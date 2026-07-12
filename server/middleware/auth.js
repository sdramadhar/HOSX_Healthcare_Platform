export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header && process.env.NODE_ENV === "production") {
    return res.status(401).json({ error: "unauthorized" });
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    const role = req.headers["x-hosx-role"] || "Patient";
    if (roles.length && !roles.includes(role)) {
      return res.status(403).json({ error: "forbidden" });
    }
    next();
  };
}
