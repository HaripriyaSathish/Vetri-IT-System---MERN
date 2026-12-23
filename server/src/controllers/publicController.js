import pool from '../config/db.js';
import { getPageData, getSiteData } from '../services/pageData.js';
import { asyncHandler, httpError } from '../utils/helpers.js';
import { sendEnquiryMail, sendEnquiryConfirmation } from '../utils/sendEmail.js';
import { recordVisit } from '../utils/visitors.js';

// Website visitor count (one call per page view from SiteLayout); never fails the page
export const trackVisit = asyncHandler(async (req, res) => {
  await recordVisit({ vid: req.body?.vid, path: req.body?.path, ua: req.get('user-agent') }).catch((err) => console.error('visit not recorded:', err.message));
  res.status(204).end();
});

// Global data for header/footer: settings + nav lists
export const getSite = asyncHandler(async (req, res) => res.json(await getSiteData()));

// Page meta + ordered active sections + collections the sections need
export const getPage = asyncHandler(async (req, res) => {
  const data = await getPageData(req.params.slug);
  if (!data) throw httpError(404, 'Page not found');
  res.json(data);
});

export const createEnquiry = asyncHandler(async (req, res) => {
  const clean = (v, max) => String(v ?? '').trim().slice(0, max);
  const e = {
    name: clean(req.body.name, 150), email: clean(req.body.email, 150), phone: clean(req.body.phone, 30),
    service: clean(req.body.service, 150), message: clean(req.body.message, 5000), source: clean(req.body.source, 100),
  };
  // same rules as the website forms (client/src/lib/validate.js)
  if (!e.name || e.name.length < 2) throw httpError(400, 'Please enter your full name');
  if (!/^[\p{L} .'-]+$/u.test(e.name)) throw httpError(400, 'Name can only contain letters');
  // phone: numbers only; accept an optional +91 / 91 prefix, then a 10-digit Indian mobile number
  const digits = e.phone.replace(/^\+?91(?=\d{10}$)/, '');
  if (!/^\d+$/.test(e.phone.replace(/^\+/, '')) || !/^[6-9]\d{9}$/.test(digits)) throw httpError(400, 'Please enter a valid 10-digit mobile number');
  e.phone = digits;
  if (e.email && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(e.email)) throw httpError(400, 'Please enter a valid email');
  if (e.message.length > 2000) throw httpError(400, 'Project description is too long');
  const [r] = await pool.query('INSERT INTO enquiries SET ?', [e]);
  sendEnquiryMail(e)
    .then((sent) => sent && console.log('📧 Enquiry email sent'))
    .catch((err) => console.error('❌ Enquiry email failed:', err.message));
  sendEnquiryConfirmation(e).catch((err) => console.error('❌ Enquiry confirmation email failed:', err.message));
  res.status(201).json({ id: r.insertId, message: 'Thank you! Our team will contact you shortly.' });
});
