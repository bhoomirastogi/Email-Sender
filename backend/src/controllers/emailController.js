const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: String(process.env.SMTP_SECURE || "false") === "true", 
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }, 
  tls: {
    rejectUnauthorized: false 
  }
});

transporter.verify((error, success) => {
  if (error) {
    console.error("❌ SMTP Verify  hello Error:", error);
  } else {
    console.log("✅ SMTP verified OK");
  }
});

exports.sendEmail = async (req, res) => {
  try {
    const { to, subject, html, text } = req.body;

    if (!to || !subject || (!html && !text)) {
      return res.status(400).json({
        success: false,
        message: "to, subject and (html or text) are required",
      });
    }

    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to,
      subject,
      text: text || undefined,
      html: html || undefined,
    });

    return res.json({
      success: true,
      message: "Email sent",
      messageId: info.messageId,
    });
  } catch (error) {
    console.error("Send email error:", error);
    return res.status(500).json({ success: false, message: "Email sending failed" });
  }
};
