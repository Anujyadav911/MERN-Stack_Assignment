const sequelize = require("./config/db");

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log("MySQL Connected Successfully!");
  } catch (error) {
    console.error("Connection failed:", error);
  }
}

testConnection();
