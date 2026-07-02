const Joi = require('joi');

const createContactSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required()
        .messages({
            'string.empty': 'Contact name is required',
            'string.min': 'Name must be at least 2 characters',
            'string.max': 'Name cannot exceed 100 characters'
        }),
    
    email: Joi.string()
        .email()
        .trim()
        .lowercase()
        .allow(null, '')
        .messages({
            'string.email': 'Please provide a valid email address'
        }),
    
    phone: Joi.string()
        .trim()
        .allow(null, '')
        .messages({
            'string.empty': 'Phone number cannot be empty'
        }),
    
    address: Joi.string()
        .trim()
        .allow(null, '')
        .max(200)
        .messages({
            'string.max': 'Address cannot exceed 200 characters'
        }),
    
    country: Joi.string()
        .trim()
        .allow(null, '')
        .max(100)
        .messages({
            'string.max': 'Country cannot exceed 100 characters'
        })
}).custom((value, helpers) => {
    // At least one of email or phone should be provided
    if (!value.email && !value.phone) {
        return helpers.error('any.custom', {
            message: 'At least one of email or phone is required'
        });
    }
    return value;
});

const updateContactSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .messages({
            'string.min': 'Name must be at least 2 characters',
            'string.max': 'Name cannot exceed 100 characters'
        }),
    
    email: Joi.string()
        .email()
        .trim()
        .lowercase()
        .allow(null, '')
        .messages({
            'string.email': 'Please provide a valid email address'
        }),
    
    phone: Joi.string()
        .trim()
        .allow(null, '')
        .messages({
            'string.empty': 'Phone number cannot be empty'
        }),
    
    address: Joi.string()
        .trim()
        .allow(null, '')
        .max(200)
        .messages({
            'string.max': 'Address cannot exceed 200 characters'
        }),
    
    country: Joi.string()
        .trim()
        .allow(null, '')
        .max(100)
        .messages({
            'string.max': 'Country cannot exceed 100 characters'
        })
}).min(1).messages({
    'object.min': 'At least one field must be provided for update'
});

const searchContactsSchema = Joi.object({
    name: Joi.string().trim().allow(null, ''),
    email: Joi.string().email().trim().allow(null, ''),
    phone: Joi.string().trim().allow(null, ''),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
}).custom((value, helpers) => {
    // At least one search criteria should be provided
    if (!value.name && !value.email && !value.phone) {
        return helpers.error('any.custom', {
            message: 'At least one search criteria (name, email, or phone) is required'
        });
    }
    return value;
});

const listContactsSchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().trim().valid('name', 'email', 'phone', 'createdAt', '-name', '-email', '-phone', '-createdAt').default('createdAt'),
    search: Joi.string().trim().allow(null, '')
});

module.exports = {
    createContactSchema,
    updateContactSchema,
    searchContactsSchema,
    listContactsSchema
};