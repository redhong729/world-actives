const { ZodError } = require('zod');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: '参数校验失败',
      issues: err.errors,
    });
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: err.message || '服务器内部错误',
  });
};

module.exports = errorHandler;

