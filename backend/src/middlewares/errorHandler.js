const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  const message = err.message || "Internal Server Error";

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = err.message;
  } else {
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export default errorHandler;
