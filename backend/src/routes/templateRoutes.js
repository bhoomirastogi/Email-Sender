const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const { listTemplates, createTemplate } = require("../controllers/templateController");

router.get("/", auth, listTemplates);
router.post("/", auth, createTemplate);

module.exports = router;
