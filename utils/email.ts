import nodemailer from 'nodemailer';

/**
 * Send a quotation PDF as an email attachment to a recipient.  The SMTP
 * configuration is read from environment variables.  See `.env.example`
 * for details on required values.  Any errors thrown from Nodemailer
 * should be caught by the caller.
 *
 * @param to      The recipient email address
 * @param subject The subject line of the message
 * @param text    Plain text content for the email body
 * @param pdf     A Buffer containing the PDF to attach
 */
export async function sendQuotationEmail(
  to: string,
  subject: string,
  text: string,
  pdf: Buffer,
): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    text,
    attachments: [
      {
        filename: 'quotation.pdf',
        content: pdf,
      },
    ],
  });
}