const axios = require("axios");
const EmailTemplate = require("../models/EmailTemplate");

async function sendWithConcurrency(recipients, workerCount, sendOne) {
  const failed = [];
  let sent = 0;

  let idx = 0;
  const workers = Array.from({ length: workerCount }, async () => {
    while (idx < recipients.length) {
      const current = recipients[idx++];
      try {
        await sendOne(current);
        sent++;
      } catch (e) {
        failed.push({
          email: current?.email,
          error: e?.response?.data?.message || e.message,
        });
      }
    }
  });

  await Promise.all(workers);
  return { sent, failed };
}

exports.sendCampaign = async (req, res) => {
  try {
    const creator = req.user?.name;
    const organizationName =
      req.user?.organizationName || req.body.organizationName;

    if (!creator)
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized" });

    if (!organizationName) {
      return res
        .status(400)
        .json({ success: false, message: "organizationName is required" });
    }

    const { templateId, subject, html, recipients } = req.body;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "recipients[] is required" });
    }

    let finalSubject = subject;
    let finalHtml = html;

    if (templateId) {
      const t = await EmailTemplate.findOne({ _id: templateId, organizationName });
      if (!t)
        return res
          .status(404)
          .json({ success: false, message: "Template not found" });

      finalSubject = t.subject;
      finalHtml = t.html;
    }

    if (!finalSubject || !finalHtml) {
      return res.status(400).json({
        success: false,
        message: "subject+html OR templateId is required",
      });
    }

    if (!process.env.BREVO_API_KEY || !process.env.FROM_EMAIL) {
      return res.status(500).json({
        success: false,
        message: "BREVO_API_KEY or FROM_EMAIL missing in env",
      });
    }

    const concurrency = Math.min(5, recipients.length);

    const { sent, failed } = await sendWithConcurrency(
      recipients,
      concurrency,
      async (r) => {
        if (!r?.email) throw new Error("Recipient email missing");

        await axios.post(
          "https://api.brevo.com/v3/smtp/email",
          {
            sender: {
              email: process.env.FROM_EMAIL,
              name: organizationName || "Email Sender",
            },
            to: [{ email: r.email, name: r.name || "" }],
            subject: finalSubject,
            htmlContent: finalHtml,
          },
          {
            headers: {
              "api-key": process.env.BREVO_API_KEY,
              "content-type": "application/json",
              accept: "application/json",
            },
            timeout: 15000,
          }
        );
      }
    );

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
