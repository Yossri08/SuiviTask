// backend/routes/scoreRoutes.js
const express = require("express");
const router = express.Router();
const scoreController = require("../controllers/scoreController");

router.post("/task/:taskId", scoreController.calculateForTask);
router.get("/", scoreController.getAll);
router.get("/task/:taskId", scoreController.getForTask);

module.exports = router;
