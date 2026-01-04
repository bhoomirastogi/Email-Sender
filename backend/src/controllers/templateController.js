const EmailTemplate = require("../models/EmailTemplate");

exports.listTemplates = async (req, res) => {
  const organizationName = req.user.organizationName;
  const items = await EmailTemplate.find({ organizationName }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, templates: items });
};

exports.createTemplate = async (req, res) => {
  const { name, subject, html } = req.body;
  const organizationName = req.user.organizationName;

  if (!organizationName) return res.status(400).json({ success: false, message: "organizationName required" });
  if (!name || !subject || !html)
    return res.status(400).json({ success: false, message: "name, subject, html are required" });

  const t = await EmailTemplate.create({
    name,
    subject,
    html,
    createdBy: req.user._id,
    organizationName,
  });

  res.status(201).json({ success: true, template: t });
};
