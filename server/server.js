const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Read environment variables
require("dotenv").config({ path: path.join(__dirname, ".env") });

const { PORT = 5000, MONGO_URI, JWT_SECRET } = process.env;

app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://capstone-medicine-reminder.netlify.app"
  ]
}));
app.use(express.json());

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }
});
const User = mongoose.model("User", userSchema);

const medicineSchema = new mongoose.Schema({
    medicineName: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    notes: String,
    status: { type: String, enum: ["Pending", "Taken"], default: "Pending" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
});
const Medicine = mongoose.model("Medicine", medicineSchema);

// Allow only logged-in users
const auth = (req, res, next) => {
    try {
        const token = (req.headers.authorization || "").split(" ")[1];
        req.userId = jwt.verify(token, JWT_SECRET).id;
        next();
    } catch {
        res.status(401).json({ error: "Please log in" });
    }
};

// Keep only the fields a user may change
const pickFields = (body = {}) => {
    const fields = ["medicineName", "dosage", "date", "time", "notes", "status"];
    return Object.fromEntries(fields.filter((f) => f in body).map((f) => [f, body[f]]));
};

app.get("/", (req, res) => res.send("Medicine Reminder app is running."));

app.post("/register", async (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || password.length < 6) {
        return res.status(400).json({ error: "Enter name, email and a password of 6+ characters" });
    }
    if (await User.findOne({ email: String(email).toLowerCase().trim() })) {
        return res.status(400).json({ error: "Email already registered" });
    }
    await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ message: "Registered" });
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(String(password), user.password))) {
        return res.status(401).json({ error: "Wrong email or password" });
    }
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ token });
});

app.post("/medicines", auth, async (req, res) => {
    const medicine = await Medicine.create({ ...pickFields(req.body), user: req.userId });
    res.status(201).json(medicine);
});

app.get("/medicines", auth, async (req, res) => {
    res.json(await Medicine.find({ user: req.userId }));
});

app.get("/medicines/:id", auth, async (req, res) => {
    const medicine = await Medicine.findOne({ _id: req.params.id, user: req.userId });
    if (!medicine) return res.status(404).json({ error: "Medicine not found" });
    res.json(medicine);
});

app.put("/medicines/:id", auth, async (req, res) => {
    const medicine = await Medicine.findOneAndUpdate(
        { _id: req.params.id, user: req.userId },
        pickFields(req.body),
        { returnDocument: "after", runValidators: true }
    );
    if (!medicine) return res.status(404).json({ error: "Medicine not found" });
    res.json(medicine);
});

app.delete("/medicines/:id", auth, async (req, res) => {
    const medicine = await Medicine.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!medicine) return res.status(404).json({ error: "Medicine not found" });
    res.json({ message: "Deleted" });
});

app.use((err, req, res, next) => {
    console.log(err.message);
    res.status(400).json({ error: "Invalid request" });
});

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    
    .catch((err) => console.log(err));