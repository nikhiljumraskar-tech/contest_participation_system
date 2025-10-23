const jwt = require("jsonwebtoken");
const { STATUS_CODES, USER_ROLES } = require("../config/constants");

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(STATUS_CODES.BAD_REQUEST).json({
      success: false,
      message: "access token required",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(STATUS_CODES.BAD_REQUEST).json({
      success: false,
      message: "invalid or expired token",
    });
  }
};

const authorizeAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== USER_ROLES.ADMIN) {
    return res.status(STATUS_CODES.BAD_REQUEST).json({
      success: false,
      message: "you do not have permission to perform this action",
    });
  }
  next();
};

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token) {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
  } else {
    req.user = { role: USER_ROLES.GUEST };
  }
  next();
};

module.exports = {
  authenticateToken,
  authorizeAdmin,
  optionalAuth,
};
