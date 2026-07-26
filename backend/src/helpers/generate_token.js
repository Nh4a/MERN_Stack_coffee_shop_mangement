const jwt = require("jsonwebtoken");

const generate_token = (payload) => {
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });
  return token;
};

module.exports = generate_token;
