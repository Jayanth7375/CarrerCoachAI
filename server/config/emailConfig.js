const nodemailer = require('nodemailer');

const getTransporter = async () => {
  // If Gmail variables are set in environment, use Gmail service for real delivery
  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    console.log("Using Gmail Service for email delivery");
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });
    return { transporter, isTest: false };
  }

  // If SMTP variables are set in environment, use them for real delivery
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    console.log("Using custom SMTP configuration for email delivery");
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    return { transporter, isTest: false };
  }

  // Otherwise, automatically generate an Ethereal SMTP test inbox on the fly
  console.log("No custom SMTP configured. Initializing temporary Ethereal SMTP server...");
  try {
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
    return { transporter, isTest: true };
  } catch (error) {
    console.error("Failed to generate Ethereal mail account, defaulting to log fallback:", error);
    // Return dummy transporter that just logs
    return {
      transporter: {
        sendMail: async (mailOptions) => {
          console.log("====== LOG EMAIL FALLBACK ======");
          console.log(`To: ${mailOptions.to}`);
          console.log(`Subject: ${mailOptions.subject}`);
          console.log(`Attachment size: ${mailOptions.attachments?.[0]?.content?.length || 0} bytes`);
          console.log("================================");
          return { messageId: "dummy-id", testUrl: null };
        }
      },
      isTest: true
    };
  }
};

module.exports = { getTransporter };
