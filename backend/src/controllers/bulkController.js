const { extractEmailsFromFile } = require("../utils/extractEmails");

exports.uploadConsumers = async (req, res) => {
  try {
    // Mandatory: creator + organization
    const creator = req.user?.name;
    const organizationName = req.user?.organizationName || req.body.organizationName;

    if (!creator) return res.status(401).json({ success: false, message: "Unauthorized" });
    if (!organizationName)
      return res.status(400).json({ success: false, message: "organizationName is required" });

    if (!req.file) return res.status(400).json({ success: false, message: "File is required" });

    const { recipients, invalid } = extractEmailsFromFile(req.file);

    return res.json({
      success: true,
      creator,
      organizationName,
      totalValid: recipients.length,
      totalInvalid: invalid.length,
      preview: recipients.slice(0, 30),
      invalidPreview: invalid.slice(0, 30),
      recipients, 
    });
  } catch (err) {
    console.error("Upload error:", err);
    return res.status(400).json({ success: false, message: err.message || "Upload failed" });
  }
};
