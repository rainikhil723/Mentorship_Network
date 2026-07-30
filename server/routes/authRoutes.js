const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware'); // bouncer

// POST request to /api/auth/register
router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/profile', authMiddleware, (req, res) => {
    
    res.json({
        success: true,
        message: 'Welcome to your private profile dashboard!',
        user: req.user 
    });
});

module.exports = router;