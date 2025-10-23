const { pool } = require("../config/database");
const {
  STATUS_CODES,
  USER_ROLES,
  CONTEST_ACCESS,
} = require("../config/constants");

const createContest = async (req, res, next) => {
  try {
    const {
      name,
      description,
      access_level,
      prize,
      start_time,
      end_time,
      questions,
    } = req.body;

    if (!name || !start_time || !end_time) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "Name, start time, and end time are required",
      });
    }

    if(access_level && ![CONTEST_ACCESS.VIP, CONTEST_ACCESS.NORMAL].includes(access_level)) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "allowed access levels are vip or normal",
      });
    }

    const [result] = await pool.query(
      "insert into contests (name, description, access_level, prize, start_time, end_time, created_by) values (?, ?, ?, ?, ?, ?, ?)",
      [
        name,
        description,
        access_level || CONTEST_ACCESS.NORMAL,
        prize,
        start_time,
        end_time,
        req.user.id,
      ],
    );

    const contestId = result.insertId;

    if (questions && Array.isArray(questions) && questions.length > 0) {
      for (const q of questions) {
        await pool.query(
          "insert into questions (contest_id, question_text, question_type, options, correct_answer, points) values (?, ?, ?, ?, ?, ?)",
          [
            contestId,
            q.question_text,
            q.question_type,
            JSON.stringify(q.options),
            JSON.stringify(q.correct_answer),
            q.points || 1,
          ],
        );
      }
    }

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      message: "contest created successfully",
      data: {
        id: contestId,
        name,
        access_level: access_level || CONTEST_ACCESS.NORMAL,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAllContests = async (req, res, next) => {
  try {
    const userRole = req.user.role;
    let query =
      "select id, name, description, access_level, prize, start_time, end_time, created_at from contests";

    let contests = [];

    if (userRole == USER_ROLES.GUEST || userRole == USER_ROLES.NORMAL) {
      query += " where access_level = ?";
      [contests] = await pool.query(query, [CONTEST_ACCESS.NORMAL]);
    } else if (userRole == USER_ROLES.VIP) {
      query += " where access_level IN (?, ?)";
      [contests] = await pool.query(query, [CONTEST_ACCESS.NORMAL, CONTEST_ACCESS.VIP]);
    } else if (userRole == USER_ROLES.ADMIN) {
      [contests] = await pool.query(query);
    } else {
      [contests] = [[]];
    }

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      data: contests,
    });
  } catch (error) {
    next(error);
  }
};

// Get single contest details
const getContestById = async (req, res, next) => {
  try {
      const { id } = req.params;
      const userRole = req.user.role;

      // Get contest details
      const [contests] = await pool.query(
          'SELECT * FROM contests WHERE id = ?',
          [id]
      );

      if (contests.length === 0) {
          return res.status(STATUS_CODES.NOT_FOUND).json({
              success: false,
              message: 'Contest not found'
          });
      }

      const contest = contests[0];

      // Check access permissions
      if (userRole === USER_ROLES.GUEST) {
          // Guests can only view contest info, not questions
          return res.status(STATUS_CODES.OK).json({
              success: true,
              data: {
                  id: contest.id,
                  name: contest.name,
                  description: contest.description,
                  access_level: contest.access_level,
                  prize: contest.prize,
                  start_time: contest.start_time,
                  end_time: contest.end_time,
                  message: 'Please sign in to participate'
              }
          });
      }

      if (contest.access_level === CONTEST_ACCESS.VIP && userRole === USER_ROLES.NORMAL) {
          return res.status(STATUS_CODES.FORBIDDEN).json({
              success: false,
              message: 'This is a VIP contest. Upgrade to VIP to access.'
          });
      }

      // Get questions for the contest
      const [questions] = await pool.query(
          'SELECT id, question_text, question_type, options, points FROM questions WHERE contest_id = ?',
          [id]
      );

      res.status(STATUS_CODES.OK).json({
          success: true,
          data: {
              ...contest,
              questions
          }
      });
  } catch (error) {
      next(error);
  }
};

module.exports = {
  createContest,
  getAllContests,
  getContestById,
};
