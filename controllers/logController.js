// backend/controllers/logController.js
const Log = require("../models/logModel");
const logger = require("../middlewares/logger");

exports.create = async (req, res) => {
  try {
    const { action, taskId } = req.body;

    if (!action) {
      return res.status(400).json({ message: "Le champ 'action' est requis" });
    }

    const log = await Log.create({ action, taskId });

    logger.info(`Nouveau log créé: ${action} (Task ID: ${taskId || "aucun"})`);

    res.status(201).json(log);
  } catch (error) {
    logger.error(`Erreur création log: ${error.message}`);
    res.status(500).json({ message: "Erreur interne serveur" });
  }
};
