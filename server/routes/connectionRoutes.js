const express = require('express');
const router = express.Router();
const { sendRequest, getIncomingRequests, updateRequestStatus, getMyConnections } = require('../controllers/connectionController');
const authMiddleware = require('../middleware/authMiddleware');

// POST request to /api/connections/request
// Notice the bouncer is here: You must be logged in to send a request!
router.post('/request', authMiddleware, sendRequest);
router.get('/incoming', authMiddleware, getIncomingRequests);
router.get('/my', authMiddleware, getMyConnections);
router.put('/update', authMiddleware, updateRequestStatus);

module.exports = router;