const { pool } = require("../config/database");
const {
  STATUS_CODES,
  USER_ROLES,
  CONTEST_ACCESS,
} = require("../config/constants");

const joinContest = async (req, res, next) => {
  try {
    const { contest_id } = req.body;
    const userId = req.user.id;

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

    if (
      contest.access_level == CONTEST_ACCESS.VIP &&
      req.user.role == USER_ROLES.NORMAL
    ) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "this is a VIP contest. you need VIP access.",
      });
    }

    const [existing] = await pool.query(
      "select id from participations where user_id = ? and contest_id = ?",
      [userId, contest_id],
    );

    if (existing.length > 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "you are already participating in this contest",
      });
    }

    const [result] = await pool.query(
      "insert into participations (user_id, contest_id) values (?, ?)",
      [userId, contest_id],
    );

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      message: "successfully joined the contest",
      data: {
        participation_id: result.insertId,
        contest_id,
      },
    });
  } catch (error) {
    next(error);
  }
};

const submitAnswers = async (req, res, next) => {
  try {
    const { contest_id, answers } = req.body;
    const userId = req.user.id;

    if (!contest_id || !answers || !Array.isArray(answers)) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "contest ID and answers array are required",
      });
    }

    const [participations] = await pool.query(
      "select * from participations where user_id = ? and contest_id = ?",
      [userId, contest_id],
    );

    if (participations.length == 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "you have not joined this contest",
      });
    }

    const participation = participations[0];

    if (participation.submitted_at) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "you have already submitted answers for this contest",
      });
    }

    const [questions] = await pool.query(
      "select id, correct_answer, points from questions where contest_id = ?",
      [contest_id],
    );

    let totalScore = 0;

    for (const answer of answers) {
      const question = questions.find((q) => q.id == answer.question_id);

      if (!question) continue;

      const correctAnswer = question.correct_answer;
      const userAnswer = answer.user_answer;

      let isCorrect = false;
      if (Array.isArray(correctAnswer)) {
        isCorrect =
          JSON.stringify(correctAnswer.sort()) ==
          JSON.stringify(userAnswer.sort());
      } else {
        isCorrect = correctAnswer == userAnswer;
      }

      if (isCorrect) {
        totalScore += question.points;
      }

      await pool.query(
        "insert into user_answers (participation_id, question_id, user_answer, is_correct) values (?, ?, ?, ?)",
        [
          participation.id,
          answer.question_id,
          JSON.stringify(userAnswer),
          isCorrect,
        ],
      );
    }

    await pool.query(
      "update participations set score = ?, submitted_at = NOW() where id = ?",
      [totalScore, participation.id],
    );

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      message: "answers submitted successfully",
      data: {
        score: totalScore,
        total_questions: questions.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyParticipations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [participations] = await pool.query(
      `select p.id, p.contest_id, p.started_at, p.submitted_at, p.score,
                    c.name as contest_name, c.description, c.prize
             from participations p
             join contests c on p.contest_id = c.id
             where p.user_id = ?
             order by p.started_at desc`,
      [userId],
    );

    const completed = participations.filter((p) => p.submitted_at != null);
    const inProgress = participations.filter((p) => p.submitted_at == null);

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      data: {
        completed,
        in_progress: inProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyPrizes = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [prizes] = await pool.query(
      `select pw.*, c.name as contest_name
             from prizes_won pw
             join contests c on pw.contest_id = c.id
             where pw.user_id = ?
             order by pw.won_at desc`,
      [userId],
    );

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      data: prizes,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  joinContest,
  submitAnswers,
  getMyParticipations,
  getMyPrizes,
};
