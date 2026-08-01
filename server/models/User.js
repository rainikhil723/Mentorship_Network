const mongoose = require('mongoose');

// Define the blueprint for a User
const UserSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true // No two users can have the same email
    },
    password: { 
        type: String, 
        required: true 
    },
    role: { 
        type: String, 
        enum: ['Student', 'Alumni'], // Forces the role to be one of these two exactly
        required: true 
    },
    industry: { 
        type: String, 
        default: '' 
    },
    skills: { 
        type: [String], // An array of strings 
        default: [] 
    },
    bio: { 
        type: String, 
        default: '' 
    },
    profilePicture: { 
        type: String, 
        default: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" 
    },
    experience: { 
        type: String, 
        default: '' 
    },
    company: { 
        type: String, 
        default: '' 
    },
    college: { 
        type: String, 
        default: '' 
    },
    location: { 
        type: String, // e.g., "New Delhi, India"
        default: '' 
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('User', UserSchema);