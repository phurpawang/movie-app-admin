const express = require("express");
const cors = require("cors");
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Hard-coded credentials
const USERNAME = "admin";
const PASSWORD = "admin123";

// Login endpoint
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    console.log("Received login:", req.body);

    if (!username || !password) {
        return res.status(400).json({
            success: false,
            message: "Username and password required"
        });
    }

    if (username === USERNAME && password === PASSWORD) {
        return res.status(200).json({
            success: true,
            message: "Login successful"
        });
    } else {
        return res.status(401).json({
            success: false,
            message: "Invalid username or password"
        });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
