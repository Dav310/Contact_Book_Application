export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const successResponse = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

export const errorMiddleware = (error, req, res, next) => {
  console.error(error);
  
  const statusCode = error.statusCode || 500;
  
  return res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
    data: null
  });
};
