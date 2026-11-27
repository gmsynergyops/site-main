import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

interface CandidateInviteParams {
  email: string;
  name: string;
  role: string;
  tempPassword?: string;
  loginUrl: string;
}

export async function sendCandidateInviteEmail({
  email,
  name,
  role,
  tempPassword,
  loginUrl,
}: CandidateInviteParams) {
  const formattedRole = role
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const mailOptions = {
    from: `"Synergy Hospital Admin" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: `Welcome to Synergy Hospital CMS Portal — Your Login Credentials`,
    html: `
      <div style="margin:0; padding:0; background-color:#f4f7f9; font-family:Arial, Helvetica, sans-serif; color:#263238;">
        <div style="max-width:600px; margin:40px auto; background:#ffffff; border:1px solid #e2e8ec; border-radius:12px; overflow:hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          
          <!-- Header -->
          <div style="background:#0f5c68; padding:32px; text-align:center;">
            <div style="font-size:13px; color:#bfe5e8; text-transform:uppercase; letter-spacing:1.5px; font-weight:700;">
              Synergy Super Speciality Hospital
            </div>
            <h1 style="margin:12px 0 0; font-size:24px; color:#ffffff; font-weight:700;">
              Staff &amp; CMS Portal Access
            </h1>
          </div>

          <!-- Body -->
          <div style="padding:32px;">
            <p style="font-size:16px; line-height:1.6; margin-top:0;">
              Hello <strong>${name}</strong>,
            </p>
            <p style="font-size:14px; line-height:1.6; color:#4a5568;">
              You have been granted access to the Synergy Hospital Management System with the role of <strong>${formattedRole}</strong>.
            </p>

            <!-- Credentials Box -->
            <div style="margin:24px 0; padding:20px; background:#f0f8f8; border-left:4px solid #0f8b8d; border-radius:6px;">
              <div style="font-size:12px; font-weight:700; text-transform:uppercase; color:#0f5c68; letter-spacing:1px; margin-bottom:10px;">
                Your Access Credentials
              </div>
              <div style="font-size:14px; margin-bottom:6px;">
                <strong>Portal URL:</strong> <a href="${loginUrl}" style="color:#0f5c68; text-decoration:none;">${loginUrl}</a>
              </div>
              <div style="font-size:14px; margin-bottom:6px;">
                <strong>Username / Email:</strong> ${email}
              </div>
              ${
                tempPassword
                  ? `<div style="font-size:14px; margin-bottom:6px;">
                      <strong>Temporary Password:</strong> <code style="background:#ffffff; padding:3px 8px; border-radius:4px; font-family:monospace; font-size:15px; color:#c53030; border:1px solid #e2e8f0;">${tempPassword}</code>
                    </div>`
                  : `<div style="font-size:14px; color:#2d3748;">
                      You can log in directly using the <strong>Sign in with Google</strong> button with this email.
                    </div>`
              }
            </div>

            <!-- Login CTA -->
            <div style="text-align:center; margin:32px 0 16px;">
              <a href="${loginUrl}" style="background:#0f5c68; color:#ffffff; padding:12px 28px; text-decoration:none; border-radius:6px; font-weight:600; font-size:15px; display:inline-block;">
                Access Dashboard
              </a>
            </div>

            <p style="font-size:12px; color:#718096; line-height:1.5; margin-top:28px;">
              * Note: For security reasons, please change your temporary password immediately upon your first login. Do not share this email or your credentials with anyone.
            </p>
          </div>

          <!-- Footer -->
          <div style="padding:16px 32px; background:#f8fafb; border-top:1px solid #e8edef; text-align:center;">
            <p style="margin:0; font-size:12px; color:#879399;">
              Synergy Super Speciality Hospital &amp; Cancer Institute, Gorakhpur
            </p>
          </div>

        </div>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}
