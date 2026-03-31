const authorize = (...roles) => {
  return (req, res, next) => {

    if (!roles.includes(req.userInfo.role)) {
      return res.status(403).json({
        message: "You are not allowed to perform this action"
      });
    }

    next();
  };
};

module.exports = authorize

