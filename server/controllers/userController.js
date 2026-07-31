const User = require('../models/User');

// GET: Users ki list nikalna (Student ya Alumni) based on query param
exports.getAllAlumni = async (req, res) => {
    try {
        const requestedRole = req.query.role === 'Student' ? 'Student' : 'Alumni';
        const currentUserId = req.user?.id || req.user?.userId || req.user?._id;

        const query = { role: requestedRole };
        if (currentUserId) {
            query._id = { $ne: currentUserId };
        }

        const users = await User.find(query).select('-password');

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};