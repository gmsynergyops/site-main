import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Where all career applications should land.
const HR_EMAIL = "hrdsynergy1@gmail.com";

// Same limits the client already enforces — re-checked here because the
// client-side check can always be bypassed (devtools, direct API calls, etc).
const MAX_RESUME_SIZE_MB = 2;
const ACCEPTED_RESUME_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        const name = formData.get("name")?.toString() ?? "";
        const sex = formData.get("sex")?.toString() ?? "";
        const department = formData.get("department")?.toString() ?? "";
        const jobTitle = formData.get("jobTitle")?.toString() ?? "";
        const number = formData.get("number")?.toString() ?? "";
        const email = formData.get("email")?.toString() ?? "";
        const resume = formData.get("resume") as File | null;

        // Basic server-side validation (mirrors the zod schema on the client).
        if (!name || !sex || !department || !number || !email) {
            return NextResponse.json(
                { error: "Missing required fields." },
                { status: 400 }
            );
        }

        if (!resume) {
            return NextResponse.json(
                { error: "Resume file is required." },
                { status: 400 }
            );
        }

        if (!ACCEPTED_RESUME_TYPES.includes(resume.type)) {
            return NextResponse.json(
                { error: "Only PDF or Word documents are accepted." },
                { status: 400 }
            );
        }

        if (resume.size > MAX_RESUME_SIZE_MB * 1024 * 1024) {
            return NextResponse.json(
                { error: `File must be under ${MAX_RESUME_SIZE_MB}MB.` },
                { status: 400 }
            );
        }

        const resumeBuffer = Buffer.from(await resume.arrayBuffer());

        // 1. Upload Resume to ImageKit CDN
        let resumeUrl = "";
        let resumeFileId = "";

        try {
            const { imagekit } = await import("@features/media/lib/imagekit");
            const cleanFileName = (resume.name || "resume.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
            const uploadRes = await imagekit.upload({
                file: resumeBuffer.toString("base64"),
                fileName: cleanFileName,
                folder: "/hospital-cms/resumes",
                useUniqueFileName: true,
            });

            if (uploadRes && uploadRes.url) {
                resumeUrl = uploadRes.url;
                resumeFileId = uploadRes.fileId;
            }
        } catch (uploadErr) {
            console.error("ImageKit resume upload error:", uploadErr);
        }

        // 2. Save Application to MongoDB
        try {
            const { connectDB } = await import("@shared/lib/mongodb");
            const { CareerSubmission } = await import("@features/careers/models/CareerSubmission");
            await connectDB();
            await CareerSubmission.create({
                name,
                sex,
                department,
                jobTitle,
                number,
                email,
                resumeFileName: resume.name,
                resumeFileId,
                resumeUrl,
                status: "new",
            });
        } catch (dbErr) {
            console.error("Failed to save career submission to DB:", dbErr);
        }

        // 3. Send Notification Email to HR (safely wrapped)
        try {
            if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
                const transporter = nodemailer.createTransport({
                    service: "gmail",
                    auth: {
                        user: process.env.GMAIL_USER,
                        pass: process.env.GMAIL_APP_PASSWORD,
                    },
                });

                await transporter.sendMail({
                    from: `"Synergy Careers" <${process.env.GMAIL_USER}>`,
                    to: HR_EMAIL,
                    replyTo: email,
                    subject: `New Career Application — ${name} (${department})`,
                    html: `
  <div style="margin:0; padding:0; background-color:#f4f7f9; font-family:Arial, Helvetica, sans-serif; color:#263238;">
    <div style="max-width:680px; margin:40px auto; background:#ffffff; border:1px solid #e2e8ec; border-radius:12px; overflow:hidden;">

      <!-- Header -->
      <div style="background:#0f5c68; padding:28px 32px;">
        <div style="font-size:13px; color:#bfe5e8; text-transform:uppercase; letter-spacing:1.5px; font-weight:600;">
          Careers Department
        </div>
        <h1 style="margin:8px 0 0; font-size:26px; line-height:1.3; color:#ffffff; font-weight:600;">
          New Career Application
        </h1>
        <p style="margin:8px 0 0; color:#d8eef0; font-size:14px; line-height:1.6;">
          A new job application has been submitted through the hospital website.
        </p>
      </div>

      <!-- Content -->
      <div style="padding:32px;">

        <div style="margin-bottom:24px;">
          <p style="margin:0; font-size:14px; color:#718096;">
            Applicant Information
          </p>
          <div style="height:2px; width:40px; background:#0f8b8d; margin-top:8px;"></div>
        </div>

        <!-- Applicant Details -->
        <table cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
          <tr>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; width:38%; color:#718096; font-size:14px;">
              Full Name
            </td>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; color:#263238; font-size:15px; font-weight:600;">
              ${name}
            </td>
          </tr>

          <tr>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; color:#718096; font-size:14px;">
              Sex
            </td>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; color:#263238; font-size:15px;">
              ${sex}
            </td>
          </tr>

          <tr>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; color:#718096; font-size:14px;">
              Department
            </td>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; color:#263238; font-size:15px;">
              ${department}
            </td>
          </tr>

          <tr>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; color:#718096; font-size:14px;">
              Phone
            </td>
            <td style="padding:14px 0; border-bottom:1px solid #edf1f3; color:#263238; font-size:15px;">
              ${number}
            </td>
          </tr>

          <tr>
            <td style="padding:14px 0; color:#718096; font-size:14px;">
              Email
            </td>
            <td style="padding:14px 0; color:#263238; font-size:15px;">
              ${email}
            </td>
          </tr>
        </table>

        <!-- Resume Notice -->
        <div style="margin-top:28px; padding:18px 20px; background:#f0f8f8; border-left:4px solid #0f8b8d; border-radius:6px;">
          <p style="margin:0; font-size:14px; color:#31565a; line-height:1.6;">
            <strong style="color:#0f5c68;">Resume Attached &amp; Uploaded</strong><br />
            ${resumeUrl ? `<a href="${resumeUrl}" target="_blank" style="color:#0f8b8d; font-weight:600; text-decoration:underline;">Click here to view online on Cloud CDN</a><br />` : ''}
            The applicant's resume is also attached to this email.
          </p>
        </div>

        <!-- Action -->
        <div style="margin-top:28px; text-align:center;">
          <p style="margin:0; font-size:13px; color:#8a969c;">
            Please review the application and contact the applicant if their profile matches the requirements.
          </p>
        </div>

      </div>

      <!-- Footer -->
      <div style="padding:20px 32px; background:#f8fafb; border-top:1px solid #e8edef; text-align:center;">
        <p style="margin:0; font-size:12px; color:#879399;">
          This application was submitted through the hospital's official website.
        </p>
        <p style="margin:6px 0 0; font-size:12px; color:#a0aaaf;">
          Careers &amp; Recruitment Department
        </p>
      </div>

    </div>
  </div>
`,
                    attachments: [
                        {
                            filename: resume.name,
                            content: resumeBuffer,
                            contentType: resume.type,
                        },
                    ],
                });
            }
        } catch (emailErr) {
            console.warn("Could not dispatch career notification email:", emailErr);
        }

        return NextResponse.json({ success: true, resumeUrl });
    } catch (error) {
        console.error("Career form submission error:", error);
        return NextResponse.json(
            { error: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
}