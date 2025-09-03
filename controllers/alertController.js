// backend/controllers/alertController.js
const Alert = require("../models/alertModel");
const Log = require("../models/logModel");
const logger = require("../middlewares/logger");

exports.create = async (req, res) => {
  try {
    const alert = await Alert.create(req.body);
    await Log.create({ action: `Alert created: ${alert.message}`, taskId: alert.relatedTask });
    logger.info(`Alert created (id=${alert.id})`);
    res.status(201).json(alert);
  } catch (err) {
    logger.error(`create alert error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAll = async (req, res) => {
  try {
    const alerts = await Alert.findAll();
    res.json(alerts);
  } catch (err) {
    logger.error(`getAll alerts error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const id = req.params.id;
    const alert = await Alert.findByPk(id);
    if (!alert) return res.status(404).json({ error: "Not found" });
    await alert.update({ isRead: true });
    await Log.create({ action: `Alert read: ${id}`, taskId: alert.relatedTask });
    logger.info(`Alert marked read (id=${id})`);
    res.json(alert);
  } catch (err) {
    logger.error(`mark alert read error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};
