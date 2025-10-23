const express = require("express");
const router = express.Router();
const {
  joinContest,
  submitAnswers,
  getMyParticipations,
  getMyPrizes,
} = require("../controllers/participationController");
const { authenticateToken } = require("../middleware/auth");

router.post("/join", authenticateToken, joinContest);
router.post("/submit", authenticateToken, submitAnswers);
router.get("/my-participations", authenticateToken, getMyParticipations);
router.get("/my-prizes", authenticateToken, getMyPrizes);

module.exports = router;
