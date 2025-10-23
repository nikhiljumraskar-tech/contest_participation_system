const express = require("express");
const router = express.Router();
const {
  createContest,
  getAllContests,
  getContestById,
} = require("../controllers/contestController");
const {
  authenticateToken,
  authorizeAdmin,
  optionalAuth,
} = require("../middleware/auth");

router.get("/", optionalAuth, getAllContests);
router.post("/", authenticateToken, authorizeAdmin, createContest);
router.get("/:id", optionalAuth, getContestById);

module.exports = router;
