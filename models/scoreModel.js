// backend/models/scoreModel.js
const { DataTypes } = require("sequelize");
const sequelize = require("./db");

const Score = sequelize.define("Score", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  taskId: { type: DataTypes.INTEGER, allowNull: false },
  score: { type: DataTypes.FLOAT, allowNull: false },
  calculatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: "scores",
  timestamps: false
});

module.exports = Score;
