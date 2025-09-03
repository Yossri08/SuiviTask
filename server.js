// backend/server.js
require("dotenv").config();
const app = require("./app");
const sequelize = require("./models/db");
const logger = require("./middlewares/logger");

// nsajel les models via squelize
const Task = require("./models/taskModel");
const Log = require("./models/logModel");
const Score = require("./models/scoreModel");
const Alert = require("./models/alertModel");

// associations
Task.hasMany(Log, { foreignKey: "taskId" });
Log.belongsTo(Task, { foreignKey: "taskId" });

Task.hasMany(Score, { foreignKey: "taskId" });
Score.belongsTo(Task, { foreignKey: "taskId" });

Task.hasMany(Alert, { foreignKey: "relatedTask" });
Alert.belongsTo(Task, { foreignKey: "relatedTask" });

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.authenticate();
    logger.info("DB connection OK");
    await sequelize.sync({ alter: true }); 
    app.listen(PORT, () => {
      logger.info(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    logger.error(`Server start error: ${err.message}`);
    process.exit(1);
  }
})();
