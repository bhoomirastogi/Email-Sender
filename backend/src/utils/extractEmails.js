const { parse: parseCsv } = require("csv-parse/sync");
const XLSX = require("xlsx");

const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

function normalizeEmail(v) {
  return String(v || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return emailRegex.test(email);
}

function guessEmailField(obj) {
  const keys = Object.keys(obj || {});
  const candidates = ["email", "email address", "e-mail", "mail", "emailaddress"];
  for (const k of keys) {
    if (candidates.includes(k.toLowerCase().trim())) return k;
  }
  // fallback: any key containing "email"
  const emailKey = keys.find((k) => k.toLowerCase().includes("email"));
  return emailKey || null;
}

function guessNameField(obj) {
  const keys = Object.keys(obj || {});
  const candidates = ["name", "full name", "fullname", "customer name"];
  for (const k of keys) {
    if (candidates.includes(k.toLowerCase().trim())) return k;
  }
  const nameKey = keys.find((k) => k.toLowerCase().includes("name"));
  return nameKey || null;
}

function rowsToRecipients(rows) {
  const recipients = [];
  const invalid = [];
  const seen = new Set();

  for (const row of rows) {
    if (!row) continue;

    const emailKey = guessEmailField(row);
    const nameKey = guessNameField(row);

    // If no email column, try regex scan on row values
    let email = emailKey ? row[emailKey] : null;
    if (!email) {
      const joined = Object.values(row).join(" ");
      const match = String(joined).match(emailRegex);
      email = match ? match[0] : "";
    }

    email = normalizeEmail(email);
    const name = String((nameKey ? row[nameKey] : "") || "").trim();

    if (!email || !isValidEmail(email)) {
      invalid.push({ name, email });
      continue;
    }

    if (seen.has(email)) continue;
    seen.add(email);

    recipients.push({ name, email });
  }

  return { recipients, invalid };
}

function extractFromCsv(buffer) {
  const text = buffer.toString("utf-8");
  const records = parseCsv(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
  return rowsToRecipients(records);
}

function extractFromXlsx(buffer) {
  const wb = XLSX.read(buffer, { type: "buffer" });
  const sheetName = wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  return rowsToRecipients(rows);
}

function extractEmailsFromFile(file) {
  const name = (file.originalname || "").toLowerCase();
  if (name.endsWith(".csv") || file.mimetype === "text/csv") return extractFromCsv(file.buffer);
  if (name.endsWith(".xlsx")) return extractFromXlsx(file.buffer);
  // last resort: try csv
  return extractFromCsv(file.buffer);
}

module.exports = { extractEmailsFromFile };
