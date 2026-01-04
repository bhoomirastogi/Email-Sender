const multer = require("multer");

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const ok =
    file.mimetype === "text/csv" ||
    file.mimetype === "application/vnd.ms-excel" ||
    file.mimetype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    (file.originalname || "").toLowerCase().endsWith(".csv") ||
    (file.originalname || "").toLowerCase().endsWith(".xlsx");

  if (!ok) return cb(new Error("Only CSV or XLSX files are allowed"), false);
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

module.exports = upload;
