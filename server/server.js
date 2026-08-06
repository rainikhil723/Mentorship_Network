const express = require("express");
const app = express();
const cors = require('cors');
const connectDB = require('./config/db');
const { Server } = require("socket.io");
const http = require("http");

const socketHandler = require('./sockets/socket');

// Middleware to parse incoming JSON data
app.use(cors());
app.use(express.json());
require("dotenv").config(); // load environment variables from .env file


const PORT = process.env.PORT || 5001;

connectDB();

app.use('/api/auth', require('./routes/authRoutes')); // route karta h regsiter route ko and merge with /api/auth/register
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/connections', require('./routes/connectionRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));

app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: "Hello World! Your Mentorship API is running." 
    });
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", 
        methods: ["GET", "POST"]
    }
});
socketHandler(io);
server.listen(PORT, () => {
    console.log(`Server is successfully running on http://localhost:${PORT}`);
});
