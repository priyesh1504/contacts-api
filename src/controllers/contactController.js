const Contact = require('../models/Contact');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// Create new contact
const createContact = async (req, res, next) => {
    try {
        const { name, email, phone, address, country } = req.body;

        // Create contact with user reference
        const contact = await Contact.create({
            user: req.user._id,
            name,
            email: email || null,
            phone: phone || null,
            address: address || null,
            country: country || null
        });

        res.status(201).json(
            new ApiResponse(201, { contact }, 'Contact created successfully')
        );
    } catch (error) {
        next(error);
    }
};

// List all contacts with pagination and sorting
const listContacts = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, sort = 'createdAt', search } = req.query;
        
        const skip = (page - 1) * limit;
        const sortOptions = {};
        
        // Parse sort parameter
        if (sort.startsWith('-')) {
            sortOptions[sort.substring(1)] = -1;
        } else {
            sortOptions[sort] = 1;
        }

        // Build query - always filter by user
        const query = { user: req.user._id };

        // Add search filter if provided
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        // Execute queries in parallel for better performance
        const [contacts, total] = await Promise.all([
            Contact.find(query)
                .sort(sortOptions)
                .skip(skip)
                .limit(limit)
                .lean(),
            Contact.countDocuments(query)
        ]);

        const totalPages = Math.ceil(total / limit);

        res.status(200).json(
            new ApiResponse(200, {
                contacts,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages,
                    hasNext: page < totalPages,
                    hasPrev: page > 1
                }
            }, 'Contacts retrieved successfully')
        );
    } catch (error) {
        next(error);
    }
};

// Search contacts by name, email, or phone
const searchContacts = async (req, res, next) => {
    try {
        const { name, email, phone, page = 1, limit = 10 } = req.query;
        
        const skip = (page - 1) * limit;

        // Build query
        const query = { user: req.user._id };
        const orConditions = [];

        if (name) {
            orConditions.push({ name: { $regex: name, $options: 'i' } });
        }
        if (email) {
            orConditions.push({ email: { $regex: email, $options: 'i' } });
        }
        if (phone) {
            orConditions.push({ phone: { $regex: phone, $options: 'i' } });
        }

        if (orConditions.length > 0) {
            query.$or = orConditions;
        }

        // Execute queries in parallel
        const [contacts, total] = await Promise.all([
            Contact.find(query)
                .sort({ name: 1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Contact.countDocuments(query)
        ]);

        const totalPages = Math.ceil(total / limit);

        res.status(200).json(
            new ApiResponse(200, {
                contacts,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages,
                    hasNext: page < totalPages,
                    hasPrev: page > 1
                }
            }, 'Search results retrieved successfully')
        );
    } catch (error) {
        next(error);
    }
};

// Get single contact
const getContact = async (req, res, next) => {
    try {
        const contact = await Contact.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!contact) {
            return next(new ApiError(404, 'Contact not found'));
        }

        res.status(200).json(
            new ApiResponse(200, { contact }, 'Contact retrieved successfully')
        );
    } catch (error) {
        next(error);
    }
};

// Update contact
const updateContact = async (req, res, next) => {
    try {
        const { name, email, phone, address, country } = req.body;

        const contact = await Contact.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { name, email, phone, address, country },
            { new: true, runValidators: true }
        );

        if (!contact) {
            return next(new ApiError(404, 'Contact not found'));
        }

        res.status(200).json(
            new ApiResponse(200, { contact }, 'Contact updated successfully')
        );
    } catch (error) {
        next(error);
    }
};

// Delete contact
const deleteContact = async (req, res, next) => {
    try {
        const contact = await Contact.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!contact) {
            return next(new ApiError(404, 'Contact not found'));
        }

        res.status(200).json(
            new ApiResponse(200, null, 'Contact deleted successfully')
        );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createContact,
    listContacts,
    searchContacts,
    getContact,
    updateContact,
    deleteContact
};