const nodemailer = require('nodemailer');
const config = require('../config/config');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || config.smtpHost,
  port: process.env.SMTP_PORT || config.smtpPort,
  secure: process.env.SMTP_SECURE === 'true' || config.smtpSecure, // true pour 465, false pour autres
  auth: {
    user: process.env.SMTP_USER || config.smtpUser,
    pass: process.env.SMTP_PASS || config.smtpPass
  }
});

async function sendMail({ to, subject, text, html }) {
  return transporter.sendMail({
    from: process.env.SMTP_FROM || config.smtpFrom || 'no-reply@dls.com',
    to,
    subject,
    text,
    html
  });
}

module.exports = { sendMail }; 