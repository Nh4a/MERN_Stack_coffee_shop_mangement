const authorize_role = (...allowed_roles) => {
  return (req, res, next) => {
    try {
      if (!req.user || !req.user.role) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: No user authentication credentials found.",
        });
      }

      if (!allowed_roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Forbidden: You do not have permission to access this resource. Required role: [${allowed_roles.join(", ")}]`,
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error during role verification.",
        error: error.message,
      });
    }
  };
};

module.exports = authorize_role;
