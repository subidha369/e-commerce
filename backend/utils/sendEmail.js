// utils/sendEmail.js
import nodemailer from 'nodemailer';

export const sendOTPEmail = async (email, otp, name, isPasswordReset = false) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const subject = isPasswordReset ? 'Password Reset OTP' : 'Email Verification OTP';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #dc2626; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">${isPasswordReset ? 'Password Reset' : 'Email Verification'}</h1>
        </div>
        <div style="background-color: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb;">
          <h2 style="color: #1f2937;">Hello ${name}!</h2>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.5;">
            ${isPasswordReset 
              ? 'We received a request to reset your password. Use the following OTP to reset your password:' 
              : 'Thank you for registering! Use the following OTP to verify your email address:'}
          </p>
          <div style="background-color: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; border: 2px dashed #dc2626;">
            <h1 style="font-size: 32px; letter-spacing: 5px; color: #dc2626; margin: 0;">${otp}</h1>
          </div>
          <p style="color: #4b5563; font-size: 14px;">
            This OTP is valid for 10 minutes.
          </p>
          <p style="color: #4b5563; font-size: 14px; margin-top: 20px;">
            If you didn't request this, please ignore this email.
          </p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">
            This is an automated message, please do not reply to this email.
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Your Store" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      html: html,
    });

    console.log(`OTP email sent to ${email} for ${isPasswordReset ? 'password reset' : 'verification'}`);
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send email');
  }
};