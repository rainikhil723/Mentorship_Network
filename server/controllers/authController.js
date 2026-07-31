const User = require('../models/User');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken'); // <--- 1. ADDED THIS: Library to generate digital passports (tokens)

exports.registerUser = async (req, res) => {
    try {
        const { name, email, password, role, college, company, experience, location } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10); 
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
            name,
            email,
            password: hashedPassword,
            role,
            college,
            company,
            experience,
            location
        });

        await user.save();

        res.status(201).json({ 
            success: true, 
            message: 'User registered successfully!',
            data: { userId: user._id, name: user.name, role: user.role }
        });

    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if the user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        // Create the JWT Token
        const token = jwt.sign(
            { id: user._id.toString(), role: user.role, email: user.email },
            process.env.JWT_SECRET,            
            { expiresIn: '7d' }                
        );

        // Send token back to user
        res.status(200).json({
            success: true,
            message: 'Logged in successfully!',
            token: token,
            data: {
                id: user._id,
                name: user.name,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};




exports.getProfile = async (req, res) => {
    try {
        // req.user humare authMiddleware se aayega
        const userId = req.user?.id || req.user?.userId || req.user?._id;
        
        // Database se user dhoondho (password ko exclude karke)
        const user = await User.findById(userId).select('-password');
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Frontend ko data bhej do
        res.status(200).json({ success: true, user: user }); 
    } catch (error) {
        console.error("Profile fetch error in controller:", error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};