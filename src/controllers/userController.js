const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// Get user details
const getUserDetails = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        
        if (!user) {
            return next(new ApiError(404, 'User not found'));
        }

        res.status(200).json(
            new ApiResponse(200, { user }, 'User details retrieved successfully')
        );
    } catch (error) {
        next(error);
    }
};

// Update user profile
const updateUserProfile = async (req, res, next) => {
    try {
        const { name, phone, address } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, phone, address },
            { new: true, runValidators: true }
        );

        if (!user) {
            return next(new ApiError(404, 'User not found'));
        }

        res.status(200).json(
            new ApiResponse(200, { user }, 'Profile updated successfully')
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUserDetails,
    updateUserProfile
};