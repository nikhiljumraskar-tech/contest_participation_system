const { pool } = require("../config/database");
const { STATUS_CODES } = require("../config/constants");

const getContestLeaderboard = async (req, res, next) => {
  try {
    const { contest_id } = req.params;

    const [contests] = await pool.query(
      "select id, name, prize from contests where id = ?",
      [contest_id],
    );

    if (contests.length === 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "contest not found",
      });
    }

    const [leaderboard] = await pool.query(
      `select p.user_id, u.username, p.score, p.submitted_at
             FROM participations p
             join users u on p.user_id = u.id
             where p.contest_id = ? and p.submitted_at is not null
             order by p.score desc, p.submitted_at asc
             limit 100`,
      [contest_id],
    );

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      data: {
        contest: contests[0],
        leaderboard,
      },
    });
  } catch (error) {
    next(error);
  }
};

const awardPrizes = async (req, res, next) => {
  try {
    const { contest_id } = req.body;

    const [contests] = await pool.query("select * from contests where id = ?", [
      contest_id,
    ]);

    if (contests.length == 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "contest not found",
      });
    }

    const contest = contests[0];

    const [topScorers] = await pool.query(
      `select user_id, score from participations 
             where contest_id = ? and submitted_at is not null
             order by score desc, submitted_at asc
             limit 1`,
      [contest_id],
    );

    if (topScorers.length == 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "no participants found for this contest",
      });
    }

    const winner = topScorers[0];

    const [existing] = await pool.query(
      "select id from prizes_won where user_id = ? and contest_id = ?",
      [winner.user_id, contest_id],
    );

    if (existing.length > 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "prize already awarded for this contest",
      });
    }

    await pool.query(
      "insert into prizes_won (user_id, contest_id, prize) values (?, ?, ?)",
      [winner.user_id, contest_id, contest.prize],
    );

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      message: "prize awarded successfully",
      data: {
        user_id: winner.user_id,
        score: winner.score,
        prize: contest.prize,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getContestLeaderboard,
  awardPrizes,
};
