import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOGO_PATH = path.resolve(__dirname, "../assets/nestro-logo.png");

let cachedTestAccount = null;

const getEtherealTransporter = async () => {
  if (!cachedTestAccount) {
    cachedTestAccount = await nodemailer.createTestAccount();
  }
  return nodemailer.createTransport({
    host: cachedTestAccount.smtp.host,
    port: cachedTestAccount.smtp.port,
    secure: cachedTestAccount.smtp.secure,
    auth: {
      user: cachedTestAccount.user,
      pass: cachedTestAccount.pass,
    },
  });
};

const sendOtpMail = async (email, otp, name = "") => {
  const digits = String(otp || "").split("");
  const greetingName = name ? name.trim() : "there";
  const siteUrl = (process.env.FRONTEND_URL || "http://localhost:3000")
    .split(",")[0]
    .trim()
    .replace(/\/$/, "");

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nestro Verification Code</title>
</head>
<body style="margin:0;padding:0;background-color:#f5efe8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e1e1e;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5efe8;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8e0d5;box-shadow:0 10px 30px rgba(44,32,22,0.08);">

          <!-- Top Centered Brand Logo -->
          <tr>
            <td align="center" style="padding:28px 24px 18px;background-color:#ffffff;">
              <img src="cid:nestro-logo" alt="Nestro" width="76" height="76" style="display:block;width:76px;height:76px;border-radius:18px;object-fit:contain;margin:0 auto;border:0;" />
              <p style="margin:10px 0 0;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#8b5e3c;">
                NESTRO FURNITURE
              </p>
            </td>
          </tr>

          <!-- Coloured Accent Header Banner With Centered Icon Circle -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#2c2016 0%,#8b5e3c 100%);background-color:#8b5e3c;padding:28px 24px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" valign="middle" style="width:76px;height:76px;border-radius:50%;background-color:#ffffff;box-shadow:0 6px 16px rgba(0,0,0,0.16);">
                    <span style="font-size:32px;line-height:76px;color:#8b5e3c;">&#9993;</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Email Body -->
          <tr>
            <td style="padding:36px 34px 28px;background-color:#ffffff;">
              <h1 style="margin:0 0 14px;font-size:26px;font-weight:700;color:#1e1e1e;letter-spacing:-0.3px;">
                Email verification
              </h1>

              <p style="margin:0 0 10px;font-size:15px;line-height:1.6;color:#4b4239;">
                Hi ${greetingName},
              </p>

              <p style="margin:0 0 26px;font-size:14px;line-height:1.65;color:#5c5147;">
                You&rsquo;re almost set to continue with <strong>Nestro</strong>. Enter the 6-digit verification code below to verify your email address and keep your account secure.
              </p>

              <!-- Highlighted OTP Box -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;">
                <tr>
                  <td align="center" style="background-color:#FAF7F4;border:1.5px dashed #c6a27e;border-radius:14px;padding:22px 16px;">
                    <p style="margin:0 0 8px;font-size:10px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#8b5e3c;">
                      One-Time Verification Code
                    </p>
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        ${digits
                          .map(
                            (d) => `<td style="padding:0 4px;">
                          <div style="width:40px;height:48px;line-height:48px;text-align:center;background-color:#ffffff;border:1px solid #dfd2c3;border-radius:10px;font-family:'Courier New',Courier,monospace;font-size:24px;font-weight:700;color:#2c2016;">
                            ${d}
                          </div>
                        </td>`
                          )
                          .join("")}
                      </tr>
                    </table>
                    <p style="margin:12px 0 0;font-size:12px;color:#6d5c4d;">
                      This code expires in <strong style="color:#b91c1c;">10 minutes</strong>.
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:12px;line-height:1.6;color:#6b7280;">
                If you didn&rsquo;t request this code, you can safely ignore this email. Never share this OTP with anyone — Nestro will never ask for it.
              </p>
            </td>
          </tr>

          <!-- Accent Divider -->
          <tr>
            <td style="padding:0 34px;">
              <div style="height:2px;background-color:#e8e0d5;border-radius:2px;"></div>
            </td>
          </tr>

          <!-- Studio Footer -->
          <tr>
            <td align="center" style="padding:24px 28px 28px;background-color:#ffffff;">
              <p style="margin:0 0 10px;font-size:12px;">
                <a href="${siteUrl}/store" style="color:#8b5e3c;text-decoration:none;font-weight:600;margin:0 8px;">Store</a>
                <span style="color:#d6c8b8;">&bull;</span>
                <a href="${siteUrl}/showrooms" style="color:#8b5e3c;text-decoration:none;font-weight:600;margin:0 8px;">Showrooms</a>
                <span style="color:#d6c8b8;">&bull;</span>
                <a href="${siteUrl}/contact" style="color:#8b5e3c;text-decoration:none;font-weight:600;margin:0 8px;">Support</a>
              </p>

              <p style="margin:0 0 6px;font-size:12px;color:#6d5c4d;">
                MI Road, Panch Batti, Jaipur, Rajasthan 302001, India
              </p>

              <p style="margin:0;font-size:11px;color:#9ca3af;">
                <a href="${siteUrl}/privacy-policy" style="color:#6d5c4d;text-decoration:none;">Privacy Policy</a>
                &nbsp;|&nbsp;
                <a href="${siteUrl}/terms" style="color:#6d5c4d;text-decoration:none;">Terms &amp; Conditions</a>
                &nbsp;|&nbsp;
                &copy; ${new Date().getFullYear()} Nestro
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const attachments = fs.existsSync(LOGO_PATH)
    ? [
        {
          filename: "nestro-logo.png",
          path: LOGO_PATH,
          cid: "nestro-logo",
          contentDisposition: "inline",
        },
      ]
    : [];

  try {
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");

    if (smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        port: 587,
        secure: false,
        auth: { user: smtpUser, pass: smtpPass },
      });

      const info = await transporter.sendMail({
        from: `"Nestro Verification" <${smtpUser}>`,
        to: email,
        subject: "Your Nestro Verification Code",
        html: htmlContent,
        attachments,
      });

      console.log("Email sent via Gmail:", info.messageId);
      return { info, previewUrl: null };
    }
    throw new Error("SMTP credentials missing");
  } catch (error) {
    console.warn("Gmail SMTP failed, trying Ethereal dev fallback:", error.message);

    if (process.env.NODE_ENV === "production") {
      throw new Error("Email delivery failed. Configure valid SMTP credentials.");
    }

    const etherealTransporter = await getEtherealTransporter();
    const info = await etherealTransporter.sendMail({
      from: `"Nestro Verification" <${cachedTestAccount.user}>`,
      to: email,
      subject: "Your Nestro Verification Code",
      html: htmlContent,
      attachments,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log("OTP Email (Ethereal Dev Preview):", previewUrl);
    return { info, previewUrl };
  }
};

export default sendOtpMail;
