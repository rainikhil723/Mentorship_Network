// controllers/messageController.js
const Message = require('../models/Message');
const Connection = require('../models/Connection');

// 1. Naya message save karna
exports.sendMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const { connectionId, text } = req.body;

        if (!connectionId || !text?.trim()) {
            return res.status(400).json({ success: false, message: 'Connection ID and text are required' });
        }

        const connection = await Connection.findById(connectionId);
        if (!connection || connection.status !== 'Accepted') {
            return res.status(404).json({ success: false, message: 'Accepted connection not found' });
        }

        if (connection.student.toString() !== userId && connection.mentor.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'Not authorized to message this connection' });
        }

        const receiver = connection.student.toString() === userId ? connection.mentor : connection.student;
        const newMessage = new Message({ connectionId, sender: userId, receiver, text: text.trim() });
        await newMessage.save();

        res.status(201).json({ success: true, data: newMessage });
    } catch (error) {
        console.error('Send Message Error:', error);
        res.status(500).json({ success: false, message: 'Message save nahi ho paya' });
    }
};

// 2. Ek connection ke saare purane messages fetch karna
exports.getMessages = async (req, res) => {
    try {
        const userId = req.user.id;
        const { connectionId } = req.params;

        const connection = await Connection.findById(connectionId);
        if (!connection || connection.status !== 'Accepted') {
            return res.status(404).json({ success: false, message: 'Accepted connection not found' });
        }

        if (connection.student.toString() !== userId && connection.mentor.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'Not authorized to view this conversation' });
        }

        const messages = await Message.find({ connectionId }).sort({ createdAt: 1 });
        res.status(200).json({ success: true, data: messages });
    } catch (error) {
        console.error('Fetch Messages Error:', error);
        res.status(500).json({ success: false, message: 'Messages fetch karne me error aayi' });
    }
};

