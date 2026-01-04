const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const { uploadConsumers } = require("../controllers/bulkController");

router.post("/upload", auth, upload.single("file"), uploadConsumers);

module.exports = router;
