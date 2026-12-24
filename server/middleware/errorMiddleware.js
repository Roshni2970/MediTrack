// middleware/errorMiddleware.js
// notFound: runs when no route matches.
// errorHandler: runs whenever next(error) is called. It must have 4 parameters.

const notFound = (req, res, next) => {
  res.status(404);
  next(new Error("Route not found: " + req.method + " " + req.originalUrl));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message;

  // Mongoose validation errors (missing name, wrong date format, etc.)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Wrong data type for a field
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid value for field: " + err.path;
  }

  // Duplicate value for a unique field (for example the same email twice)
  if (err.code === 11000) {
    statusCode = 400;
    message =
      err.keyPattern && err.keyPattern.email
        ? "An account with this email already exists"
        : "This value already exists";
  }

  // Broken JSON in the request body
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  res.status(statusCode).json({ success: false, message: message });
};

module.exports = { notFound, errorHandler };
