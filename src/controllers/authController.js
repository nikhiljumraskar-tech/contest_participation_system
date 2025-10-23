const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/database");
const { STATUS_CODES, USER_ROLES } = require("../config/constants");

const signup = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password ) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "username, email, and password are required",
      });
    }

    if (role && ![ USER_ROLES.VIP, USER_ROLES.NORMAL].includes(role)) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "allowed roles are VIP or normal",
      });
    }

    const [existingUsers] = await pool.query(
      "select id from users where email = ? OR username = ?",
      [email, username],
    );

    if (existingUsers.length > 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "user already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      "insert into users (username, email, password, role) values (?, ?, ?, ?)",
      [username, email, hashedPassword, role || USER_ROLES.NORMAL],
    );

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      message: "user registered successfully",
      data: {
        id: result.insertId,
        username,
        email,
        role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "email and password are required",
      });
    }

    const [users] = await pool.query("select * from users where email = ?", [
      email,
    ]);

    if (users.length == 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "invalid credentials",
      });
    }

    const user = users[0];

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      message: "login successful",
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const [users] = await pool.query(
      "select id, username, email, role, created_at from users where id = ?",
      [req.user.id],
    );

    if (users.length == 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: "user not found",
      });
    }

    res.status(STATUS_CODES.OK_REQUEST).json({
      success: true,
      data: users[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  getProfile,
};
