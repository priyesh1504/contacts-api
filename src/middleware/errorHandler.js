const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';
    
    // Log error in development
    if (process.env.NODE_ENV === 'development') {
        console.error('ERROR:', err);
    }

    // Handle Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        const message = `Duplicate value for ${field}. This ${field} is already in use.`;
        err = new ApiError(400, message);
    }

    // Handle Mongoose validation error
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(e => ({
            field: e.path,
            message: e.message
        }));
        err = new ApiError(400, 'Validation failed', true, null, errors);
    }

    // Handle Mongoose CastError (invalid ObjectId)
    if (err.name === 'CastError') {
        const message = `Invalid ${err.path}: ${err.value}`;
        err = new ApiError(400, message);
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        err = new ApiError(401, 'Invalid token. Please login again.');
    }

    if (err.name === 'TokenExpiredError') {
        err = new ApiError(401, 'Your token has expired. Please login again.');
    }

    // Send error response
    res.status(err.statusCode).json({
        success: false,
        message: err.message,
        errors: err.errors || undefined,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
};

module.exports = errorHandler;