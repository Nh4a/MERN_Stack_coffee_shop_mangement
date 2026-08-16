const jwt = require("jsonwebtoken");

const verify_token = (req, res, next) => {
  const auth_header = req.headers["authorization"];
  if (!auth_header || !auth_header.startsWith("Bearer ")) {
    return res.status(401).json({
      ok: false,
      message: "Access Denied: Missing or malformed authorization header.",
    });
  }

  const token = auth_header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(403).json({
        ok: false,
        message: "Forbidden: Your session has expired. Please re-authenticate.",
      });
    }

    return res.status(403).json({
      ok: false,
      message:
        "Forbidden: Authentication token signature mismatch or corrupted.",
    });
  }
};

module.exports = verify_token;
