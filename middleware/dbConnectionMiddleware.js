const mongoose = require("mongoose");
  const keys = require("../config/keys");

  const connectToDatabase = async (dbUri) => {
    try {
      await mongoose.connect(dbUri);
      // console.log("Database connection established successfully");
      
      
    } catch (error) {
      // console.error("Error connecting to database:", error);
      throw error;
    }
  };

  const closeDatabaseConnection = async () => {
    try {
      await mongoose.disconnect();
      // console.log("Database connection closed successfully");
    } catch (error) {
      console.error("Error closing database connection:", error);
      throw error;
    }
  };



  const dbConnectionMiddleware = async (req, res, next) => {
    try {
      const appId = req.params.appId;
      if(!appId){
        return res.status(400).json({message:"appId is required!"})
      }
      const getDbUriByAppId = (appId) => {
        return keys.apps[appId] || keys.defaultDatabase;
      };
      const dbUri = getDbUriByAppId(appId);

      // Close previous database connection if exists
      if (mongoose.connection.readyState === 1) {
        await closeDatabaseConnection();
      }
      await connectToDatabase(dbUri);
      next();
    } catch (error) {
      next(error);
    }
  };

  module.exports = dbConnectionMiddleware;