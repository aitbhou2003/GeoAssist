import { verifyJwt } from "../utils/token.js";

export function verifyToken(req, res, next) {
  try {
    var token = req.headers.authorization;
    if (token === undefined) {
      return res.json("token not exist");
    }

    token = token.split(" ")[1];
    if (!token) {
      return res.status(401).json("token not found");
    }
    const verify = verifyJwt(token);
    req.user = verify;
    next();
  } catch (error) {
    next(error);
  }
}

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    try {
      if (roles.includes(req.user.userRole)) {
        return next();
      }

      return res.status(403).json({
        success: false,
        message: "Not authorized user",
      });
    } catch (error) {
      next(error);
    }
  };
}
