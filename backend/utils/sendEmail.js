
import nodemailer from "nodemailer";

const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Escape HTML to prevent customer or admin text from being interpreted as HTML.
const escapeHtml = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// Existing OTP email function
export const sendOTPEmail = async (
  email,
  otp,
  name,
  isPasswordReset = false
) => {
  try {
    const transporter = createTransporter();

    const subject = isPasswordReset
      ? "Password Reset OTP"
      : "Email Verification OTP";

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #dc2626; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">
            ${isPasswordReset ? "Password Reset" : "Email Verification"}
          </h1>
        </div>

        <div style="background-color: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb;">
          <h2 style="color: #1f2937;">Hello ${name}!</h2>

          <p style="color: #4b5563; font-size: 16px; line-height: 1.5;">
            ${
              isPasswordReset
                ? "We received a request to reset your password. Use the following OTP to reset your password:"
                : "Thank you for registering! Use the following OTP to verify your email address:"
            }
          </p>

          <div style="background-color: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; border: 2px dashed #dc2626;">
            <h1 style="font-size: 32px; letter-spacing: 5px; color: #dc2626; margin: 0;">
              ${otp}
            </h1>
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
      subject,
      html,
    });

    console.log(
      `OTP email sent to ${email} for ${
        isPasswordReset ? "password reset" : "verification"
      }`
    );
  } catch (error) {
    console.error("Email sending error:", error);
    throw new Error("Failed to send email");
  }
};

// New function: Send admin reply to a customer
export const sendContactReplyEmail = async (
  email,
  name,
  subject,
  reply
) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error("Email credentials are not configured.");
    }

    const transporter = createTransporter();

    const safeName = escapeHtml(name);
    const safeReply = escapeHtml(reply);
    const safeSubject = escapeHtml(subject || "General inquiry");

    await transporter.sendMail({
      from: `"GadgetHub Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Re: ${subject || "General inquiry"}`,

      text: `Hello ${name},

Thank you for contacting GadgetHub.

${reply}

Regards,
GadgetHub Support
${process.env.EMAIL_USER}`,

      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">

          <div style="background: #111; padding: 24px; text-align: center;">
            <h1 style="color: white; margin: 0;">GadgetHub</h1>
            <p style="color: #aaa; margin: 8px 0 0;">
              Customer Support
            </p>
          </div>

          <div style="padding: 30px; border: 1px solid #e5e5e5;">
            <h2 style="font-size: 20px;">
              Hello ${safeName},
            </h2>

            <p style="color: #555; line-height: 1.7;">
              Thank you for contacting GadgetHub. Here is our response to your inquiry.
            </p>

            <div style="background: #f7f7f7; border-left: 4px solid #222; padding: 18px; margin: 24px 0;">
              <p style="white-space: pre-wrap; line-height: 1.7; margin: 0;">${safeReply}</p>
            </div>

            <p style="color: #777; font-size: 13px;">
              Regarding: ${safeSubject}
            </p>

            <p style="margin-top: 28px;">
              Regards,<br />
              <strong>GadgetHub Support</strong>
            </p>
          </div>

          <div style="padding: 15px; text-align: center; color: #999; font-size: 12px;">
            © ${new Date().getFullYear()} GadgetHub. All rights reserved.
          </div>

        </div>
      `,
    });

    console.log(`Contact reply successfully sent to ${email}`);
  } catch (error) {
    console.error("Contact reply email error:", error);
    throw new Error("Failed to send reply email.");
  }
};

export const sendOrderStatusEmail = async (
  email,
  name,
  orderNumber,
  orderStatus
) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error("Email credentials are not configured.");
    }

    const statusDetails = {
      pending: {
        title: "Order Pending",
        message: "We have received your order and it is waiting for processing.",
      },
      processing: {
        title: "Order Processing",
        message: "Your order is now being prepared.",
      },
      delivered: {
        title: "Order Delivered",
        message: "Your order has been marked as delivered. Thank you for shopping with GadgetHub!",
      },
      cancelled: {
        title: "Order Cancelled",
        message: "Your order has been cancelled. Please contact GadgetHub support if you need assistance.",
      },
    };

    const details = statusDetails[orderStatus];

    if (!details) {
      throw new Error("Invalid order status.");
    }

    const safeName = escapeHtml(name || "Customer");
    const safeOrderNumber = escapeHtml(orderNumber || "N/A");
    const safeMessage = escapeHtml(details.message);

    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"GadgetHub" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `${details.title} - Order ${orderNumber || ""}`,

      text: `Hello ${name || "Customer"},

Your GadgetHub order ${orderNumber || ""} has been updated.

Status: ${details.title}

${details.message}

Thank you for shopping with GadgetHub.

GadgetHub Support`,

      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <div style="background: #171717; padding: 24px; text-align: center;">
            <h1 style="color: white; margin: 0;">GadgetHub</h1>
            <p style="color: #bbb; margin-bottom: 0;">Order Update</p>
          </div>

          <div style="padding: 28px; border: 1px solid #e5e5e5;">
            <h2>Hello ${safeName},</h2>

            <p style="line-height: 1.6; color: #555;">
              Your order has been updated.
            </p>

            <div style="background: #f5f5f5; padding: 18px; border-radius: 8px;">
              <p style="margin: 0 0 8px; color: #777;">
                Order: <strong>${safeOrderNumber}</strong>
              </p>
              <h2 style="margin: 0 0 10px; color: #171717;">
                ${details.title}
              </h2>
              <p style="margin: 0; line-height: 1.6;">
                ${safeMessage}
              </p>
            </div>

            <p style="margin-top: 24px; line-height: 1.6;">
              Thank you for shopping with GadgetHub.
            </p>

            <p>
              Regards,<br />
              <strong>GadgetHub Support</strong>
            </p>
          </div>
        </div>
      `,
    });

    console.log(`Order status email sent to ${email}`);
    return true;
  } catch (error) {
    console.error("Order status email error:", error);
    throw new Error("Failed to send order status email.");
  }
};

