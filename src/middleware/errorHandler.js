const { STATUS_CODES } = require("../config/constants");

const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: "Internal server error",
  });
};

const notFound = (req, res, next) => {
  res.status(STATUS_CODES.NOT_FOUND).json({
    success: false,
    message: "Route not found",
  });
};

module.exports = {
  errorHandler,
  notFound,
};
