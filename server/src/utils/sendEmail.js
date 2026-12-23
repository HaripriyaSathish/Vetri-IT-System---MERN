import { getMailer } from '../config/mailer.js';
import { escapeHtml as h } from './helpers.js';

export const sendEnquiryMail = async (e) => {
  const mail = await getMailer();
  if (!mail) { console.warn('⚠️  Email (SMTP) is not set up: enquiry email skipped'); return false; }
  await mail.transporter.sendMail({
    from: `"Vetri Website" <${mail.user}>`,
    to: mail.mailTo,
    replyTo: e.email || undefined,
    subject: `New enquiry from ${e.name}`,
    html: `<h3>New Enquiry</h3>
      <p><b>Name:</b> ${h(e.name)}</p><p><b>Email:</b> ${h(e.email || '-')}</p>
      <p><b>Phone:</b> ${h(e.phone)}</p><p><b>Service:</b> ${h(e.service || '-')}</p>
      <p><b>Message:</b><br/>${h(e.message || '-')}</p>`,
  });
  return true;
};

// Confirmation to the visitor (only when they gave an email address)
export const sendEnquiryConfirmation = async (e) => {
  const mail = e.email && await getMailer();
  if (!mail) return false;
  await mail.transporter.sendMail({
    from: `"Vetri IT Systems" <${mail.user}>`,
    to: e.email,
    replyTo: mail.mailTo,
    subject: 'We received your enquiry - Vetri IT Systems',
    html: `<p>Hi ${h(e.name)},</p>
      <p>Thank you for contacting Vetri IT Systems. We have received your enquiry${e.service ? ` about <b>${h(e.service)}</b>` : ''} and our team will contact you shortly.</p>
      <p>Regards,<br/>Vetri IT Systems</p>`,
  });
  return true;
};

// "Send test email" in the admin panel: goes to the enquiry address
export const sendTestMail = async () => {
  const mail = await getMailer();
  if (!mail) return null;
  await mail.transporter.sendMail({
    from: `"Vetri Website" <${mail.user}>`,
    to: mail.mailTo,
    subject: 'Test email - Vetri IT Systems website',
    html: '<p>Your email (SMTP) settings are working. Website enquiries will be sent to this address.</p>',
  });
  return mail.mailTo;
};

// Logged once at startup so a missing / blocked SMTP setup shows up in the server logs
export const checkMailer = async () => {
  try {
    const mail = await getMailer();
    if (!mail) { console.warn('⚠️  Email (SMTP) is not set up in the admin panel or .env: enquiry emails are disabled'); return; }
    await mail.transporter.verify();
    console.log('📧 SMTP ready, enquiries go to', mail.mailTo);
  } catch (err) {
    console.error('❌ SMTP check failed, enquiry emails will not be delivered:', err.code || '', err.message);
  }
};
