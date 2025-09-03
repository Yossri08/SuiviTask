// backend/models/taskModel.js
const { DataTypes } = require("sequelize");
const sequelize = require("./db");

const Task = sequelize.define("Task", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  categorie: {type: DataTypes.STRING, },
  description: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM("pending", "in_progress", "done"), defaultValue: "pending" },
  deadline: { type: DataTypes.DATE, allowNull: true },
  priorityScore: { type: DataTypes.FLOAT, defaultValue: 0.0 },

  priorityScoreByManager: { type: DataTypes.FLOAT , defaultValue: 0.0},
  
  estimatedTime: {type: DataTypes.FLOAT, defaultValue: 0}, //qadech yabqa waqt f tache heki

  isBlocking: { type: DataTypes.BOOLEAN, defaultValue: false }, //est ce que tache tebloki fi autres taches

  complexity: {
    type : DataTypes.ENUM("low","meduim","high"),
    defaultValue: "meduim"
  },

  impact: {
    type: DataTypes.ENUM("low","meduim","high"),
    defaultValue: "low",
  },

  dependencies: {
    type: DataTypes.JSON,
    allowNull: true
  }, //les id de taches qui dépond de cette tache

  assignedTo: {type: DataTypes.STRING , allowNull: true},

  completedAt: { type: DataTypes.DATE, allowNull: true }, 
  
  commentaire: { type: DataTypes.TEXT },



}, {
  tableName: "tasks"
});

module.exports = Task;
