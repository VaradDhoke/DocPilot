import 'dotenv/config';

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

/**
 * Send a password-reset OTP email via Brevo REST API.
 * Uses native fetch — no SDK dependency required.
 *
 * @param {string} to   - recipient email address
 * @param {string} otp  - 6-digit one-time password
 */
export const sendOtpEmail = async (to, otp) => {
  const payload = {
    sender: {
      name: 'DocPilot',
      email: process.env.BREVO_SENDER_EMAIL,
    },
    to: [{ email: to }],
    subject: 'Your DocPilot Password Reset Code',
    htmlContent: `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;">
        <div style="text-align:center;margin-bottom:24px;">
          <div style="display:inline-block;background:#4f46e5;color:#fff;font-weight:700;font-size:20px;width:44px;height:44px;line-height:44px;border-radius:12px;">D</div>
        </div>
        <h2 style="text-align:center;color:#1e293b;margin:0 0 8px;">Password Reset</h2>
        <p style="text-align:center;color:#64748b;font-size:14px;margin:0 0 24px;">Use the code below to reset your DocPilot password. It expires in <strong>10 minutes</strong>.</p>
        <div style="text-align:center;background:#f8fafc;border:2px dashed #cbd5e1;border-radius:8px;padding:16px;margin-bottom:24px;">
          <span style="font-size:32px;font-weight:700;letter-spacing:8px;color:#4f46e5;">${otp}</span>
        </div>
        <p style="text-align:center;color:#94a3b8;font-size:12px;margin:0;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  };

  const response = await fetch(BREVO_API_URL, {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': process.env.BREVO_API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo email failed (${response.status}): ${error}`);
  }

  return response.json();
};
