const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;
  let code;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((error) => error.message).join('; ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Identificador o valor inválido';
  } else if (err.code === 11000) {
    statusCode = 400;
    message = 'Ya existe un registro con esos datos';
    if (err.keyPattern?.email) {
      code = 'EMAIL_ALREADY_EXISTS';
      message = 'El usuario ya existe con ese email';
    }
  }

  if (statusCode >= 500) {
    console.error(err.stack || err.message);
  } else {
    console.warn(err.message);
  }

  res.status(statusCode).json({
    success: false,
    ...(code ? { code } : {}),
    message: statusCode >= 500 ? 'Algo salio mal en el servidor' : message,
    ...(process.env.NODE_ENV === 'development' && statusCode === 500
      ? { error: err.message }
      : {})
  });
};

module.exports = {
  errorHandler,
  notFound
};
