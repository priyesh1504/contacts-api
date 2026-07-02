const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// Generate JWT Token
const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    });
};

// Signup
const signup = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return next(new ApiError(409, 'An account with this email already exists.'));
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password
        });

        // Generate token
        const token = generateToken(user._id);

        // Remove password from output
        const userObj = user.toObject();
        delete userObj.password;

        res.status(201).json(
            new ApiResponse(201, {
                user: userObj,
                token
            }, 'User registered successfully')
        );
    } catch (error) {
        next(error);
    }
};

// Login
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user and include password for comparison
        const user = await User.findOne({ email }).select('+password');
        
        if (!user || !(await user.comparePassword(password))) {
            return next(new ApiError(401, 'Invalid email or password'));
        }

        // Generate token
        const token = generateToken(user._id);

        // Remove password from output
        const userObj = user.toObject();
        delete userObj.password;

        res.status(200).json(
            new ApiResponse(200, {
                user: userObj,
                token
            }, 'Login successful')
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    signup,
    login
};