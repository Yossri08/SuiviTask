// backend/routes/logRoutes.js
const express = require("express");
const router = express.Router();
const logController = require("../controllers/logController");

router.post("/", logController.create);

module.exports = router;
