const nodemailer = require("nodemailer");
const EmailTemplate = require("../models/EmailTemplate");

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    tls: { rejectUnauthorized: false },
  });
}

exports.sendCampaign = async (req, res) => {
  try {
    const creator = req.user?.name;
    const organizationName = req.user?.organizationName || req.body.organizationName;
    if (!creator) return res.status(401).json({ success: false, message: "Unauthorized" });
    if (!organizationName) return res.status(400).json({ success: false, message: "organizationName is required" });

    const { templateId, subject, html, recipients } = req.body;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ success: false, message: "recipients[] is required" });
    }

    let finalSubject = subject;
    let finalHtml = html;

    if (templateId) {
      const t = await EmailTemplate.findOne({ _id: templateId, organizationName });
      if (!t) return res.status(404).json({ success: false, message: "Template not found" });
      finalSubject = t.subject;
      finalHtml = t.html;
    }

    if (!finalSubject || !finalHtml) {
      return res.status(400).json({ success: false, message: "subject+html OR templateId is required" });
    }

    const transporter = getTransporter();

    const failed = [];
    let sent = 0;

    // simple batching
    for (const r of recipients) {
      try {
        await transporter.sendMail({
          from: process.env.FROM_EMAIL || process.env.SMTP_USER,
          to: r.email,
          subject: finalSubject,
          html: finalHtml,
        });
        sent++;
      } catch (e) {
        failed.push({ email: r.email, error: e.message });
      }
    }

    return res.json({
      success: true,
      creator,
      organizationName,
      sent,
      failedCount: failed.length,
      failed,
    });
  } catch (err) {
    console.error("Campaign send error:", err);
    return res.status(500).json({ success: false, message: "Bulk send failed" });
  }
};
