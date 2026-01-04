const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const emailRoutes = require("./routes/emailRoutes");
app.use("/api/email", emailRoutes);

app.get("/", (req, res) => {
  res.send("Email-Sender backend is running ");
});

const bulkRoutes = require("./routes/bulkRoutes");
app.use("/api/bulk", bulkRoutes);

const templateRoutes = require("./routes/templateRoutes");
app.use("/api/templates", templateRoutes);

const campaignRoutes = require("./routes/campaignRoutes");
app.use("/api/campaigns", campaignRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

