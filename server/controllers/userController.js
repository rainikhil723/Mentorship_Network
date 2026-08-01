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

// GET: User Profile nikalna (Logged in user ke liye)
exports.getUserProfile = async (req, res) => {
    try {
        const currentUserId = req.user?.id || req.user?.userId || req.user?._id;
        const user = await User.findById(currentUserId).select('-password');

        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error("Error fetching profile:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// PUT: Profile update karna (Bio, Image, Skills)
exports.updateUserProfile = async (req, res) => {
    try {
        const { bio, profileImage, skills, name } = req.body;
        const currentUserId = req.user?.id || req.user?.userId || req.user?._id;

        let user = await User.findById(currentUserId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        // Jo details front-end se aayengi, unko update kar do
        if (name) user.name = name;
        if (bio) user.bio = bio;
        if (profileImage) user.profilePicture = profileImage; // Must be profilePicture to match Mongoose schema
        if (skills) user.skills = skills;

        await user.save();
        res.status(200).json({ success: true, message: "Profile updated successfully", data: user });
    } catch (error) {
        console.error("Error updating profile:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};