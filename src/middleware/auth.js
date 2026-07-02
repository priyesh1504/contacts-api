const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const protect = async (req, res, next) => {
    try {
        // 1. Get token from header
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return next(new ApiError(401, 'You are not logged in. Please login to get access.'));
        }

        // 2. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Check if user still exists
        const user = await User.findById(decoded.id);
        if (!user) {
            return next(new ApiError(401, 'The user belonging to this token no longer exists.'));
        }

        // 4. Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return next(new ApiError(401, 'Invalid token. Please login again.'));
        }
        if (error.name === 'TokenExpiredError') {
            return next(new ApiError(401, 'Your token has expired. Please login again.'));
        }
        next(error);
    }
};

module.exports = { protect };