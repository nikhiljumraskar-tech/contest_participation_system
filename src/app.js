const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { apiLimiter } = require("./middleware/rateLimiter");
const { errorHandler, notFound } = require("./middleware/errorHandler");

// routes
const authRoutes = require("./routes/auth");
const contestRoutes = require("./routes/contest");
const participationRoutes = require("./routes/participation");
const leaderboardRoutes = require("./routes/leaderboard");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// rate limiting
app.use("/api/", apiLimiter);

app.get("/ping", (req, res) => {
  res.json({
    success: true,
    message: "running..",
  });
});

// api routes
app.use("/api/auth", authRoutes);
app.use("/api/contests", contestRoutes);
app.use("/api/participation", participationRoutes);
app.use("/api/leaderboard", leaderboardRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = 3000;
const startServer = async () => {
  try {
    app.listen(PORT, () => {
      console.log(`running on port ${PORT}`);
    });
  } catch (error) {
    console.log("server error:", error);
  }
};

startServer();
