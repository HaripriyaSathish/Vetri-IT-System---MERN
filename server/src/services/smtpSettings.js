// Email (SMTP) settings: saved in the admin panel (settings row 'smtp'), with server/.env as the fallback
// for every field left empty. The password is stored encrypted and never leaves the server.
import crypto from 'crypto';
import pool from '../config/db.js';
import '../config/env.js';
import { httpError } from '../utils/helpers.js';

const KEY = 'smtp';
const EMAIL = /^[^\s@,<>"]+@[^\s@,<>"]+\.[A-Za-z]{2,}$/;

// encrypted with a key made from JWT_SECRET, so a copy of the database alone doesn't reveal the password
const secretKey = () => {
  if (!process.env.JWT_SECRET) throw httpError(500, 'JWT_SECRET is not set on the server, so the password cannot be stored safely');
  return crypto.scryptSync(process.env.JWT_SECRET, 'vetri-smtp-settings', 32);
};
const encrypt = (text) => {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', secretKey(), iv);
  const data = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString('base64')).join('.');
};
const decrypt = (value) => {
  const [iv, tag, data] = value.split('.').map((p) => Buffer.from(p, 'base64'));
  const d = crypto.createDecipheriv('aes-256-gcm', secretKey(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString('utf8');
};

const fromEnv = () => ({
  host: process.env.SMTP_HOST || '',
  port: Number(process.env.SMTP_PORT) || 587,
  user: process.env.SMTP_USER || '',
  mail_to: process.env.MAIL_TO || '',
});
const readSaved = async () => (await pool.query('SELECT value FROM settings WHERE setting_key = ?', [KEY]))[0][0]?.value || {};
const merge = (saved, env) => ({
  host: saved.host || env.host, port: saved.port || env.port, user: saved.user || env.user, mail_to: saved.mail_to || env.mail_to,
});
const sameAccount = (a, b) => a.host === b.host && a.user === b.user;

// What emails are sent with
export async function getSmtp() {
  const saved = await readSaved();
  const env = fromEnv();
  const smtp = merge(saved, env);
  let pass = '';
  if (saved.pass) {
    try { pass = decrypt(saved.pass); } catch { console.error('❌ The saved SMTP password cannot be read (JWT_SECRET changed?): enter it again in the admin panel'); }
  } else if (sameAccount(smtp, env)) {
    pass = process.env.SMTP_PASS || ''; // the .env password is only for the .env account
  }
  return { ...smtp, pass, mail_to: smtp.mail_to || smtp.user };
}

// What the admin panel sees: never the password, only whether there is one
export async function getSmtpForAdmin() {
  const { pass, ...saved } = await readSaved();
  const env = fromEnv();
  const active = await getSmtp();
  return {
    values: { host: saved.host || '', port: saved.port ? String(saved.port) : '', user: saved.user || '', mail_to: saved.mail_to || '' },
    defaults: { ...env, port: String(env.port) },
    password: pass ? 'saved' : active.pass ? 'env' : 'none',
    ready: Boolean(active.host && active.user && active.pass),
  };
}

export async function saveSmtp(body = {}) {
  const text = (v) => String(v ?? '').trim().slice(0, 255);
  const next = { host: text(body.host), port: text(body.port), user: text(body.user), mail_to: text(body.mail_to) };
  if (next.host && !/^[a-z0-9.-]+$/i.test(next.host)) throw httpError(400, 'SMTP host is not valid, e.g. smtp.gmail.com');
  if (next.port && !(/^\d+$/.test(next.port) && +next.port >= 1 && +next.port <= 65535)) throw httpError(400, 'SMTP port must be a number, e.g. 587');
  if (next.mail_to && !next.mail_to.split(',').every((m) => EMAIL.test(m.trim()))) throw httpError(400, 'Please enter a valid email in "Send enquiries to"');
  next.port = next.port ? Number(next.port) : '';

  const saved = await readSaved();
  const env = fromEnv();
  const password = String(body.password ?? '');
  if (password) {
    next.pass = encrypt(password);
  } else if (saved.pass && !body.clear_password) {
    // a saved password is only ever sent to the server and account it was entered for
    if (!sameAccount(merge(saved, env), merge(next, env))) throw httpError(400, 'You changed the SMTP host or username: please enter the password again');
    next.pass = saved.pass;
  }
  await pool.upsert('settings', ['setting_key'], { setting_key: KEY, value: JSON.stringify(next) });
}
