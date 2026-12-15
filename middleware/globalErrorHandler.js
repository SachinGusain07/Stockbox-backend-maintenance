// /middleware/errorHandler.js
export const errorHandler = (err, req, res, next) => {

  console.log("Error Name:", err.name);
    console.log("Error Code:", err.code);
    console.log("Error Field:", err.field);
    console.log("Error Message:", err.message);
    console.log("Error Stack:", err.stack);
    // Default error response
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    const status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
  
    // Send the error response
    res.status(statusCode).json({
      status: status,
      message: message,
    });
  };