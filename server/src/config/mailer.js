import nodemailer from 'nodemailer';
import { getSmtp } from '../services/smtpSettings.js';

// Built from the current settings on every use, so a change in the admin panel works without a restart.
// null = email is not set up yet
export const getMailer = async () => {
  const smtp = await getSmtp();
  if (!smtp.host || !smtp.user || !smtp.pass) return null;
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465, // 465 is encrypted from the start, 587 upgrades to TLS
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
  });
  return { transporter, user: smtp.user, mailTo: smtp.mail_to };
};
