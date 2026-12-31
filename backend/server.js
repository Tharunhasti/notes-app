
require("dotenv").config();
const express = require("express");
const pool = require("./db");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const notesRoutes = require("./routes/notes");

const authenticateToken = require("./middleware/authMiddleware");

const app = express();
app.use(cors());

// Middleware to read JSON data
app.use(express.json());

app.use("/api/auth", authRoutes);

// First API endpoint
app.get("/", (req, res) => {
    res.send("Notes App Backend is running!");
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Notes App API is healthy"
    });
});

app.get("/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.status(200).json({
            message: "Database connected successfully!",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database connection error:", error);
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

app.use("/api/notes", notesRoutes);

app.get("/api/protected", authenticateToken, (req, res) => {
    res.status(200).json({
        message: "You accessed a protected route!",
        user: req.user
    });
});
// Start the server
app.listen(5001, "0.0.0.0", () => {
    console.log("Server is running on port 5001");
});

console.log("Server setup completed");

