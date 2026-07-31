const mongoose = require('mongoose');

const ConnectionSchema = new mongoose.Schema({
    student: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', // it wont save user and mentor name  despite it will save there reference id
        required: true 
    },
    mentor: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    status: { 
        type: String, 
        enum: ['Pending', 'Accepted', 'Rejected'], // Sirf ye 3 status ho sakte hain
        default: 'Pending' 
    },
    message: { 
        type: String, // Student request bhejte time ek chota sa message/cover letter likh sakta hai
        default: '' 
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Connection', ConnectionSchema); // connection  name ka collection create hoga in MongoDB, jisme student aur mentor ke references save honge