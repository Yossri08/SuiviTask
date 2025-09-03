// backend/app.js
const express = require("express");
const app = express();
const logger = require("./middlewares/logger");
const cors = require("cors");



app.use(express.json());

app.use(cors());

// routes
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/scores", require("./routes/scoreRoutes"));
app.use("/api/alerts", require("./routes/alertRoutes"));
app.use("/api/logs", require("./routes/logRoutes"));



app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`);
  res.status(500).json({ error: "Server error" });
});

module.exports = app;
