const ApiError = require('../utils/ApiError');

const validate = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
            convert: true
        });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));
            
            return next(new ApiError(400, 'Validation failed', true, null, errors));
        }

        // Replace req.body with validated and sanitized value
        req.body = value;
        next();
    };
};

const validateQuery = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.query, {
            abortEarly: false,
            stripUnknown: true,
            convert: true
        });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));
            
            return next(new ApiError(400, 'Validation failed', true, null, errors));
        }

        // Replace req.query with validated and sanitized value
        req.query = value;
        next();
    };
};

module.exports = {
    validate,
    validateQuery
};