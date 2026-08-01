const express = require('express');
const router = express.Router();
const { getAIAdvice, enhanceChatMessage } = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/advice', authMiddleware, getAIAdvice);
router.post('/enhance-chat', authMiddleware, enhanceChatMessage);

module.exports = router;