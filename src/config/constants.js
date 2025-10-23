const USER_ROLES = {
  ADMIN: "admin",
  VIP: "vip",
  NORMAL: "normal",
  GUEST: "guest",
};

const CONTEST_ACCESS = {
  NORMAL: "normal",
  VIP: "vip",
};

const STATUS_CODES = {
  OK_REQUEST: 200,
  BAD_REQUEST: 400,
  INTERNAL_SERVER_ERROR: 500,
  NOT_FOUND: 404,
};

module.exports = {
  USER_ROLES,
  CONTEST_ACCESS,
  STATUS_CODES,
};
