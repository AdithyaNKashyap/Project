import jwt from "jsonwebtoken";

const jwtSecret = process.env.JWT_SECRET || "change_this_secret";

export default function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Missing Authorization header" });
  const parts = authHeader.split(" ");
  if (parts.length !== 2) return res.status(401).json({ message: "Invalid Authorization header format" });
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}
