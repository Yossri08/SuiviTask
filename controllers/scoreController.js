// backend/controllers/scoreController.js
const Task = require("../models/taskModel");
const Score = require("../models/scoreModel");
const Alert = require("../models/alertModel");
const Log = require("../models/logModel");
const logger = require("../middlewares/logger");

// -------------------- CALCUL --------------------
function isFiniteNumber(v) {
  return typeof v === "number" && Number.isFinite(v);
}

async function computePriorityScore(task) {
  let score = 50; // baseline (toute tâche commence à 50)

  // 🔹 Statut
  if (task.status === "pending") score += 10;
  if (task.status === "in_progress") score += 5;
  if (task.status === "done") score -= 30;

  // 🔹 Deadline
  if (task.deadline) {
    const ms = new Date(task.deadline).getTime() - Date.now();
    const days = ms / (1000 * 60 * 60 * 24);
    if (days <= 0) score += 40;
    else if (days <= 2) score += 30;
    else if (days <= 7) score += 10;
  }

  // 🔹 Tâche bloquante
  if (task.isBlocking) score += 20;

  // 🔹 Complexité
  if (task.complexity === "high") score += 15;
  else if (task.complexity === "low") score -= 5;

  // 🔹 Impact
  if (task.impact === "high") score += 20;
  else if (task.impact === "medium") score += 10;

  // 🔹 Temps estimé
  if (task.estimatedTime > 20) score += 10;
  else if (task.estimatedTime <= 2) score -= 5;

  // 🔹 Dépendances (seules les tâches existantes comptent)
// 🔹 Dépendances (seules les tâches existantes comptent)
if (task.dependencies) {
  let deps = task.dependencies;

  // S'assurer que c'est bien un tableau
  if (typeof deps === "string") {
    try {
      deps = JSON.parse(deps);
    } catch (e) {
      deps = [];
    }
  }

  if (Array.isArray(deps) && deps.length > 0) {
    const existingDependencies = await Task.findAll({
      where: { id: deps }
    });

    if (existingDependencies.length > 0) {
      score += existingDependencies.length * 5; // +5 par dépendance valide
    }
  }
}

  // 🔹 Influence du manager
  if (isFiniteNumber(task.priorityScoreByManager)) {
    score = (score * 0.5) + (task.priorityScoreByManager * 0.5); // 50/50 IA & manager
  }

  // cap entre 0 et 100
  score = Math.max(0, Math.min(100, score));
  return Math.round(score * 100) / 100;
}

// -------------------- CONTROLLERS --------------------
exports.calculateForTask = async (req, res) => {
  try {
    const taskId = req.params.taskId;
    const task = await Task.findByPk(taskId);
    if (!task) return res.status(404).json({ error: "Task not found" });

    // ✅ si le body contient priorityScoreByManager, on met à jour
    if (req.body && req.body.priorityScoreByManager !== undefined) {
      const managerScore = parseFloat(req.body.priorityScoreByManager);
      if (!isFinite(managerScore)) {
        return res.status(400).json({ error: "priorityScoreByManager doit être un nombre" });
      }
      await task.update({ priorityScoreByManager: managerScore });
    }

    // 🔹 recalcul (async car dépendances check DB)
    const value = await computePriorityScore(task);

    // Enregistrer le score
    const score = await Score.create({ taskId, score: value });

    // Mettre à jour le score dans la table tasks
    await task.update({ priorityScore: value });

    // Journaliser
    await Log.create({ action: `Score calculated: ${value} for task ${taskId}`, taskId });
    logger.info(`Score calculated for task ${taskId}: ${value}`);

    // 🔹 Alerte si score critique
    if (value >= 80) {
      const alert = await Alert.create({
        relatedTask: taskId,
        message: `Tâche ${taskId} avec score critique (${value})`,
        isRead: false
      });

      await Log.create({ action: `Automatic alert created: ${alert.message}`, taskId });
      logger.warn(`Automatic alert created for task ${taskId} (score=${value})`);
    }

    res.json(score);
  } catch (err) {
    logger.error(`calculateForTask error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAll = async (req, res) => {
  try {
    const scores = await Score.findAll();
    res.json(scores);
  } catch (err) {
    logger.error(`getAll scores error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getForTask = async (req, res) => {
  try {
    const taskId = req.params.taskId;
    const scores = await Score.findAll({ where: { taskId } });
    res.json(scores);
  } catch (err) {
    logger.error(`getForTask error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};
