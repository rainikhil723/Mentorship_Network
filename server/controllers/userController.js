const User = require('../models/User');

// GET: Sabhi Alumni (Mentors) ki list nikalna
exports.getAllAlumni = async (req, res) => {
    try {
        // Database mein sirf unhe dhoondho jinka role 'Alumni' hai
        // .select('-password') ka matlab hai ki password field frontend ko NAHI bhejna hai (Security!)
        const alumni = await User.find({ role: 'Alumni' }).select('-password');

        res.status(200).json({
            success: true,
            count: alumni.length,
            data: alumni
        });
    } catch (error) {
        console.error("Error fetching alumni:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};