require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

const app = express();

/* ----------------------  SECURITY & PERFORMANCE MIDDLEWARES ---------------------- */

// Helmet – adds standard security headers
app.use(helmet());

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Mongo sanitize – prevents $ and . injections
app.use((req, res, next) => {
  try {
    if (req.body) req.body = mongoSanitize.sanitize(req.body);
    if (req.params) req.params = mongoSanitize.sanitize(req.params);
    if (req.query) {
      const sanitizedQuery = mongoSanitize.sanitize(req.query);
      req.query = Object.assign({}, sanitizedQuery); // clone object safely
    }
  } catch (err) {
    console.warn("⚠️ Mongo sanitize skipped due to:", err.message);
  }
  next();
});

// Compression – gzip for smaller responses
app.use(compression());

// Rate limiter – limit requests per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 1000,
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

// CORS
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? ["https://yourdomain.com"]
        : ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
    optionsSuccessStatus: 200,
  })
);

/* ----------------------  ROUTES ---------------------- */
const routes = require("./routes");
app.use("/", routes);

/* ----------------------  GLOBAL ERROR HANDLER ---------------------- */
app.use((error, req, res, next) => {
  console.error("💥 Error:", error);

  // Duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  // Validation error
  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors,
    });
  }

  // Invalid token
  if (error.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }

  // Default
  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
});

/* ----------------------  DATABASE CONNECTION ---------------------- */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DEFAULT_DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ MongoDB Connected Successfully");

    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
    });
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

/* ----------------------  START SERVER ---------------------- */
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5001;
    const server = app.listen(PORT, () => {
      console.log(`
🚀 Server Running Successfully
📍 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || "development"}
📅 Started at: ${new Date().toLocaleString()}
`);
    });

    // Graceful shutdown
    process.on("SIGINT", () => {
      console.log("\n👋 SIGINT received. Shutting down gracefully...");
      server.close(() => {
        mongoose.connection.close();
        console.log("✅ Process terminated");
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
