// backend/models/logModel.js
const { DataTypes } = require("sequelize");
const sequelize = require("./db");

const Log = sequelize.define("Log", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  action: { type: DataTypes.STRING, allowNull: false },
  taskId: { type: DataTypes.INTEGER, allowNull: true },
  timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: "logs",
  timestamps: false
});

module.exports = Log;
