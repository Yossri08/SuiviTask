// backend/models/alertModel.js
const { DataTypes } = require("sequelize");
const sequelize = require("./db");

const Alert = sequelize.define("Alert", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  message: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM("warning", "danger", "info"), defaultValue: "info" },
  relatedTask: { type: DataTypes.INTEGER, allowNull: true },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: "alerts",
  timestamps: false
});

module.exports = Alert;
