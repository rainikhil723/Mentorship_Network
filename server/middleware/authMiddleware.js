const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // Get the token from the request headers
    // When the frontend sends a request, it will put the token in the "Authorization" header
    const authHeader = req.header('Authorization');  //"Bearer eyJhbGciOiJIUzI1..."" like this is Authorization header 

    //  Check if the token exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) { 
        return res.status(401).json({ success: false, message: 'Access denied. No valid token provided.' });
    }

    //  Extract the token (Remove the word "Bearer " from the string)
    const token = authHeader.split(' ')[1];   //Bearer eyJhbGciOiJIUzI1...".split(' ')[1] 

    try {
        //  Verify the token using your secret key from the .env file
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //  Attach the decoded user data (their ID and Role) to the request
        // This allows the next function to know EXACTLY who is making the request
        req.user = decoded;

        //  Pass control to the next function (Let them into the club!)
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid or expired token.' });
    }
};

module.exports = authMiddleware;