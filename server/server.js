const express = require("express");
const app = express();
const mongoose = require("mongoose");

// Middleware to parse incoming JSON data
app.use(express.json());
require("dotenv").config(); // load environment variables from .env file

const PORT = process.env.PORT || 5001;


mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("success"))
    .catch((err) => console.error("failure😭", err));


app.use('/api/auth', require('./routes/authRoutes')); // route karta h regsiter route ko and merge with /api/auth/register
app.use('/api/users', require('./routes/userRoutes'));

app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: "Hello World! Your Mentorship API is running." 
    });
});
app.listen(PORT, () => {
    console.log(`Server is successfully running on http://localhost:${PORT}`);
});
