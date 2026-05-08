const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin.model");

// Map to store active sessions for superadmins
const activeSessions = new Map();

// Middleware to enforce device limit for superadmins
const adminLoginCheck = async (req, res, next) => {
  try {
    const { username } = req.body;
    // console.log("username", username);

    // Find the admin in the database
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(400).json({ error: "Invalid username or password." });
    }
    // console.log("admin", admin);

    // Check if the admin is a superadmin
    if (admin.type === "super-admin") {
      // console.log("admin.type", admin.type);
      // Get the current active sessions for this superadmin
      const sessions = activeSessions.get(admin._id) || [];
      // console.log("sessions", sessions);

      // Check if the number of active sessions is already 2
      if (sessions.length >= 2) {
        // console.log("sessions", sessions);
        return res
          .status(403)
          .json({
            error: "Superadmin can only log in from 2 devices simultaneously.",
          });
      }

      // Add the new session to the tracking system
      // const token = jwt.sign(
      //   { userId: admin._id, type: admin.type, appid: admin.appid },
      //   process.env.JWT_SECRET,
      //   { expiresIn: '1h' }
      // );

      // sessions.push(token);
      activeSessions.set(admin._id, sessions);

      // Attach the token to the request for later use
      // req.token = token;
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to remove session on logout or token expiration
// const removeSession = (req, res, next) => {
//   try {
//     const token = req.headers.authorization?.split(' ')[1]; // Extract token from header
//     if (!token) {
//       return next();
//     }

//     // Decode the token to get the userId
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const userId = decoded.userId;

//     // Remove the session from the tracking system
//     const sessions = activeSessions.get(userId) || [];
//     const updatedSessions = sessions.filter(sessionToken => sessionToken !== token);
//     activeSessions.set(userId, updatedSessions);

//     next();
//   } catch (error) {
//     next(error);
//   }
// };

module.exports = { adminLoginCheck };
