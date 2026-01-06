const axios = require("axios");

exports.sendEmail = async (req, res) => {
  try {
    const { to, subject, html, text } = req.body;

    if (!to || !subject || (!html && !text)) {
      return res.status(400).json({
        success: false,
        message: "to, subject and (html or text) are required",
      });
    }

    if (!process.env.BREVO_API_KEY || !process.env.FROM_EMAIL) {
      return res.status(500).json({
        success: false,
        message: "BREVO_API_KEY or FROM_EMAIL missing in env",
      });
    }

    const htmlContent =
      html || (text ? `<pre style="font-family:inherit">${text}</pre>` : "");

    await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          email: process.env.FROM_EMAIL,
          name: "Email Sender",
        },
        to: [{ email: to }],
        subject,
        htmlContent,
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

    return res.json({
      success: true,
      message: "Email sent",
    });
  } catch (error) {
    const msg = error?.response?.data?.message || error.message;
    console.error("Send email error:", msg);
    return res.status(500).json({ success: false, message: "Email sending failed" });
  }
};
