const { verifyAccessToken } = require("../utils/tokens");

function authenticate(req, res, next) {
  const header = req.headers["authorization"];
  if (!header) return res.status(401).json({ message: "No token" });
  const token = header.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Malformed token" });
  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = authenticate;
