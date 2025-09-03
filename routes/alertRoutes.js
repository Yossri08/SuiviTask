// backend/routes/alertRoutes.js
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/alertController");

router.get("/", ctrl.getAll);
router.post("/", ctrl.create);
router.put("/:id/read", ctrl.markAsRead);

module.exports = router;
