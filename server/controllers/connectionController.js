const Connection = require('../models/Connection');
const User = require('../models/User');


exports.sendRequest = async (req, res) => {
    try {
        // req.user comes from our Auth Middleware (The Bouncer)
        // This is the Student who is currently logged in
        const studentId = req.user.id; 
        
        // The Mentor's ID and an optional message come from the frontend (Postman body)
        const { mentorId, message } = req.body;

        if (!mentorId) {
            return res.status(400).json({ success: false, message: 'Mentor ID is required' });
        }

        // Check if a request already exists so they don't spam the mentor
        const existingRequest = await Connection.findOne({ student: studentId, mentor: mentorId });
        if (existingRequest) {
            // If it was previously rejected, allow them to send it again
            if (existingRequest.status === 'Rejected') {
                existingRequest.status = 'Pending';
                existingRequest.message = message || '';
                await existingRequest.save();
                
                return res.status(200).json({
                    success: true,
                    message: 'Mentorship request sent successfully!',
                    data: existingRequest
                });
            }
            
            // If it's already Pending or Accepted, prevent sending again
            return res.status(400).json({ success: false, message: 'You have already sent a request to this mentor.' });
        }

        //  Create the new mentorship request in db
        const newConnection = new Connection({
            student: studentId,
            mentor: mentorId,
            message: message || ''
        });

        // 3. Save it to MongoDB
        await newConnection.save();

        res.status(201).json({
            success: true,
            message: 'Mentorship request sent successfully!',
            data: newConnection
        });

    } catch (error) {
        console.error("Connection Error:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET: Alumni apni aayi hui (incoming) requests dekhta hai
exports.getIncomingRequests = async (req, res) => {
    try {
        // Jo user login hai (Alumni), uski ID nikal lo
        const mentorId = req.user.id;

        // Database mein wo saari requests dhoondho jahan mentor ki ID is logged-in user ki ID ho
        // .populate() ka jaadu: Ye Student ki ID ko uske actual Name aur College se replace kar dega!
        const requests = await Connection.find({ mentor: mentorId })
            .populate('student', 'name email college role profilePicture profileImage bio skills company experience location');

        res.status(200).json({
            success: true,
            count: requests.length,
            data: requests
        });

    } catch (error) {
        console.error("Fetch Requests Error:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getMyConnections = async (req, res) => {
    try {
        const userId = req.user.id;

        const connections = await Connection.find({
            $or: [{ student: userId }, { mentor: userId }],
            status: 'Accepted'
        })
            .populate('student', 'name email role profilePicture profileImage bio skills company college experience location')
            .populate('mentor', 'name email role profilePicture profileImage bio skills company college experience location')
            .sort({ updatedAt: -1 });

        res.status(200).json({
            success: true,
            count: connections.length,
            data: connections
        });

    } catch (error) {
        console.error('Fetch My Connections Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT: Alumni request ko Accept ya Reject karta hai
exports.updateRequestStatus = async (req, res) => {
    try {
        // Frontend se 2 cheezein aayengi: Request ki ID aur naya Status
        const { requestId, status } = req.body;

        //  Status sirf 'Accepted' ya 'Rejected' hi hona chahiye
        if (status !== 'Accepted' && status !== 'Rejected') {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        // Database mein wo request dhoondho
        const connection = await Connection.findById(requestId);
        if (!connection) {
            return res.status(404).json({ success: false, message: 'Request not found' });
        }

        // Check 2 (Security): Kya ye request sach mein isi Mentor ko aayi thi?
        // req.user.id humare bouncer (middleware) se aati hai
        if (connection.mentor.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this request' });
        }

        // Request ka status update karo aur save kar do
        connection.status = status;
        await connection.save();

        res.status(200).json({
            success: true,
            message: `Request ${status} successfully!`,
            data: connection
        });

    } catch (error) {
        console.error("Update Status Error:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};