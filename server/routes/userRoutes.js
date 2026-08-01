const express = require('express');
const router = express.Router();
const { getAllAlumni, getUserProfile, updateUserProfile } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware'); // Apna bouncer import kiya

// GET request to /api/users/alumni
// Yahan humne route ke beech mein authMiddleware laga diya hai
router.get('/alumni', authMiddleware, getAllAlumni);
router.get('/profile', authMiddleware, getUserProfile);
router.put('/profile', authMiddleware, updateUserProfile);

module.exports = router;