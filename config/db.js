// config/dbConfig.js
const mongoose = require("mongoose");
const chalk = require("chalk");

const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      console.log(chalk.green("✅ MongoDB already connected"));
      return;
    }

    await mongoose.connect(process.env.DEFAULT_DB_URI, {
      maxPoolSize: 200,
      minPoolSize: 20,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4,
    });

    console.log(
      chalk.green.bold("✅ MongoDB connected: ") +
        chalk.blue.underline(process.env.DEFAULT_DB_URI)
    );
  } catch (err) {
    console.error(chalk.red.bold("❌ MongoDB connection error: "), err);
    process.exit(1);
  }
};

module.exports = connectDB;
