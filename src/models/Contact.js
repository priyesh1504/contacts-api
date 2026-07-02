const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required'],
            index: true
        },
        name: {
            type: String,
            required: [true, 'Contact name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
            minlength: [2, 'Name must be at least 2 characters']
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: null,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email address'
            ]
        },
        phone: {
            type: String,
            trim: true,
            default: null
        },
        address: {
            type: String,
            trim: true,
            default: null
        },
        country: {
            type: String,
            trim: true,
            default: null
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Compound indexes for faster search queries
contactSchema.index({ user: 1, name: 1 });
contactSchema.index({ user: 1, email: 1 });
contactSchema.index({ user: 1, phone: 1 });

// Text index for full-text search
contactSchema.index(
    { name: 'text', email: 'text', phone: 'text' },
    { weights: { name: 10, email: 5, phone: 5 } }
);

// Ensure a user can't have duplicate contacts with same email
contactSchema.index({ user: 1, email: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Contact', contactSchema);