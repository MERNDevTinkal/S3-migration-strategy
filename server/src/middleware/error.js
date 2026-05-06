export const notFoundHandler = (_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

export const errorHandler = (error, _req, res, _next) => {
  if (error.name === "MulterError") {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({ success: false, message: "File size exceeds 5 MB limit" });
    }

    return res.status(400).json({ success: false, message: error.message });
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  return res.status(statusCode).json({ success: false, message });
};
