// backend/controllers/taskController.js
const Task = require("../models/taskModel");
const Log = require("../models/logModel");
const logger = require("../middlewares/logger");

exports.getAll = async (req, res) => {
  try {
    const tasks = await Task.findAll();
    res.json(tasks);
  } catch (err) {
    logger.error(`getAll tasks error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: "Not found" });
    res.json(task);
  } catch (err) {
    logger.error(`getById task error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.create = async (req, res) => {
  try {
    const task = await Task.create(req.body);
    await Log.create({ action: `Task created: ${task.title}`, taskId: task.id });
    logger.info(`Task created (id=${task.id})`);
    res.status(201).json(task);
  } catch (err) {
    logger.error(`create task error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const [count] = await Task.update(req.body, { where: { id } });
    if (!count) return res.status(404).json({ error: "Not found" });
    await Log.create({ action: `Task updated: ${id}`, taskId: id });
    logger.info(`Task updated (id=${id})`);
    const updated = await Task.findByPk(id);
    res.json(updated);
  } catch (err) {
    logger.error(`update task error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};

exports.remove = async (req, res) => {
  try {
    const id = req.params.id;
    const count = await Task.destroy({ where: { id } });
    if (!count) return res.status(404).json({ error: "Not found" });
    await Log.create({ action: `Task deleted: ${id}`, taskId: id });
    logger.info(`Task deleted (id=${id})`);
    res.json({ success: true });
  } catch (err) {
    logger.error(`delete task error: ${err.message}`);
    res.status(500).json({ error: "Server error" });
  }
};
