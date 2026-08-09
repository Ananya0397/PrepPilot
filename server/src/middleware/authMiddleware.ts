import jwt from "jsonwebtoken";
const JWT_SECRET = "preppilot_secret_key";
const authMiddleware = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
  return res.status(401).json({
    message: "Access denied. No token provided.",
  });
}
const token = authHeader.split(" ")[1];
try {
  const decoded = jwt.verify(token, JWT_SECRET);
  (req as any).user = decoded;

  next();
} catch (error) {
  return res.status(401).json({
    message: "Invalid or expired token.",
  });
}
}
export default authMiddleware;