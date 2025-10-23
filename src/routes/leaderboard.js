const express = require("express");
const router = express.Router();
const {
  getContestLeaderboard,
  awardPrizes,
} = require("../controllers/leaderboardController");
const { authenticateToken, authorizeAdmin } = require("../middleware/auth");

router.get("/contest/:contest_id", getContestLeaderboard);

router.post("/award-prize", authenticateToken, authorizeAdmin, awardPrizes);

module.exports = router;
