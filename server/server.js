
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Load environment variables
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();

const { PORT = 5000, MONGO_URI, JWT_SECRET } = process.env;

// Middleware
app.use(cors({
    origin: [
        "http://localhost:3000",
        "https://capstone-medicine-reminder.netlify.app"
    ]
}));

app.use(express.json());

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: { type: String, required: true }
});

const User = mongoose.model("User", userSchema);

// Medicine Schema
const medicineSchema = new mongoose.Schema({
    medicineName: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    notes: String,
    status: {
        type: String,
        enum: ["Pending", "Taken"],
        default: "Pending"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
});

const Medicine = mongoose.model("Medicine", medicineSchema);

// Authentication Middleware
const auth = (req, res, next) => {
    try {
        const token = (req.headers.authorization || "").split(" ")[1];
        req.userId = jwt.verify(token, JWT_SECRET).id;
        next();
    } catch {
        res.status(401).json({ error: "Please log in" });
    }
};

// Allow only permitted fields
const pickFields = (body = {}) => {
    const fields = [
        "medicineName",
        "dosage",
        "date",
        "time",
        "notes",
        "status"
    ];

    return Object.fromEntries(
        fields
            .filter((field) => field in body)
            .map((field) => [field, body[field]])
    );
};

// Home Route
app.get("/", (req, res) => {
    res.send("Medicine Reminder app is running.");
});

// Registration Route
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password || password.length < 6) {
            return res.status(400).json({
                error: "Enter name, email and a password of 6+ characters"
            });
        }

        const existingUser = await User.findOne({
            email: String(email).toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(400).json({
                error: "Email already registered"
            });
        }

        await User.create({
            name,
            email,
            password: await bcrypt.hash(password, 10)
        });

        res.status(201).json({
            message: "Registered successfully"
        });

    } catch (error) {
        console.log("Registration error:", error.message);

        if (error.code === 11000) {
            return res.status(400).json({
                error: "Email already registered"
            });
        }

        res.status(500).json({
            error: "Registration failed"
        });
    }
});

// Login Route
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        const user = await User.findOne({
            email: String(email).toLowerCase().trim()
        });

        if (!user || !(await bcrypt.compare(String(password), user.password))) {
            return res.status(401).json({
                error: "Wrong email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({ token });

    } catch (error) {
        console.log("Login error:", error.message);
        res.status(500).json({ error: "Login failed" });
    }
});

// Add Medicine
app.post("/medicines", auth, async (req, res) => {
    try {
        const medicine = await Medicine.create({
            ...pickFields(req.body),
            user: req.userId
        });

        res.status(201).json(medicine);

    } catch (error) {
        console.log("Add medicine error:", error.message);
        res.status(400).json({ error: "Could not add medicine" });
    }
});

// Get User Medicines
app.get("/medicines", auth, async (req, res) => {
    try {
        const medicines = await Medicine.find({
            user: req.userId
        });

        res.json(medicines);

    } catch (error) {
        console.log("Get medicines error:", error.message);
        res.status(500).json({ error: "Could not fetch medicines" });
    }
});

// Get Medicine by ID
app.get("/medicines/:id", auth, async (req, res) => {
    try {
        const medicine = await Medicine.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!medicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.json(medicine);

    } catch (error) {
        res.status(400).json({ error: "Invalid medicine ID" });
    }
});

// Update Medicine
app.put("/medicines/:id", auth, async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            pickFields(req.body),
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!medicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.json(medicine);

    } catch (error) {
        res.status(400).json({ error: "Could not update medicine" });
    }
});

// Delete Medicine
app.delete("/medicines/:id", auth, async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!medicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.json({ message: "Deleted successfully" });

    } catch (error) {
        res.status(400).json({ error: "Could not delete medicine" });
    }
});

// Connect MongoDB and Start Server
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error.message);
    });
