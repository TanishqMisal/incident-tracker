const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }

  if (error.name === "CastError" && error.kind === "ObjectId") {
    return res.status(400).json({ message: "Invalid incident ID" });
  }

  res.status(500).json({ message: "Internal server error" });
};

module.exports = errorHandler;
