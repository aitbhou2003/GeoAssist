import { verifyToken } from "../utils/token";

export function verifyToken(req, res, next) {
  try {
    var token = req.headers.authorization;
    if (token === undefined) {
      return res.json("token not exist");
    }

    token = token.split(" ")[1];
    if (!token) {
      return res.json("token not found");
    }
    const verifyToken = verify.verifyToken(token);
    req.user = verifyToken;
    next();
  } catch (error) {
    next(error)
  }
}

exports.isClient = (req, res, next) => {
  try {
    if (req.user.userRole === "client") {
      next();
    } else {
      res.status(403).json({ message: "not authorized user" });
    }
  } catch (e) {
    next(error)
  }
};

exports.isTechnicien = (req, res, next) => {
  try {
    if (req.user.userRole === "technicien") {
      next();
    } else {
      res.status(403).json({ message: "not authorized user" });
    }
  } catch (e) {
    next(error)
  }
};