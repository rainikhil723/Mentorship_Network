const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    connectionId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Connection', 
        required: true 
    }, // Ise hum Chat Room ID ki tarah use karenge
    sender: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    receiver: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    text: { 
        type: String, 
        required: true 
    }
}, { timestamps: true }); // timestamps automatic 'createdAt' time add kar dega

module.exports = mongoose.model('Message', messageSchema);