const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '..', '..', 'dev-otp.log');

const sendOTP = async (email, otp, purpose = 'register') => {
  const subject = purpose === 'register' ? 'Verify your TradeTask Pro Account' : 'Reset your TradeTask Pro Password';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #10b981; text-align: center;">TradeTask Pro</h2>
      <hr style="border: 0; border-top: 1px solid #e2e8f0;" />
      <p>Hello,</p>
      <p>Thank you for using TradeTask Pro. Use the following One-Time Password (OTP) to complete your action:</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; text-align: center; color: #4f46e5; margin: 30px 0;">
        ${otp}
      </div>
      <p>This OTP is valid for 10 minutes. Please do not share this code with anyone.</p>
      <p>If you did not request this code, you can safely ignore this email.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 40px;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">&copy; 2026 TradeTask Pro. All rights reserved.</p>
    </div>
  `;

  // Check if SMTP is configured
  const hasSMTP = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

  if (!hasSMTP) {
    const logMsg = `[${new Date().toISOString()}] OTP for ${email}: ${otp} (${purpose})\n`;
    console.log(`\n==================================================`);
    console.log(`DEVELOPMENT MAIL LOG: OTP code is: ${otp}`);
    console.log(`Purpose: ${purpose} for email: ${email}`);
    console.log(`This is logged to dev-otp.log in root.`);
    console.log(`==================================================\n`);
    
    try {
      fs.appendFileSync(LOG_FILE, logMsg, 'utf-8');
    } catch (err) {
      console.error('Failed to write to dev-otp.log:', err.message);
    }
    return { success: true, localOnly: true, otp };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: parseInt(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@tradetaskpro.com',
      to: email,
      subject,
      html
    });

    return { success: true, localOnly: false };
  } catch (err) {
    console.error('SMTP sending failed, falling back to local logging:', err.message);
    // Even if SMTP fails, let's print OTP to terminal so the developer can continue
    const logMsg = `[${new Date().toISOString()}] (SMTP FAIL FALLBACK) OTP for ${email}: ${otp} (${purpose})\n`;
    fs.appendFileSync(LOG_FILE, logMsg, 'utf-8');
    return { success: true, localOnly: true, error: err.message, otp };
  }
};

module.exports = { sendOTP };
