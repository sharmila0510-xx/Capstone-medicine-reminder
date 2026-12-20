
// 1. Initialise Express
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const corsOption = {
    origin: ["http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
};

app.use(cors(corsOption));
const PORT = 5000;

// 2. All our app is going to use JSON
app.use(express.json());

// 3. Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/MedicineReminderDB")
.then(() => {
    console.log("MongoDB connected successfully!");

    // Start server after MongoDB connection
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log(err));


// 4. Create User Schema
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String
});

// 5. Create User Model
const User = mongoose.model("User", userSchema);


// 6. Create Medicine Schema
const medicineSchema = new mongoose.Schema({
    medicineName: String,
    dosage: String,
    date: Date,
    time: String,
    notes: String,
    status: {
        type: String,
        default: "Pending"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
});

// 7. Create Medicine Model
const Medicine = mongoose.model("Medicine", medicineSchema);


// 8. Health check of the app
app.get("/", (req, res) => {
    res.send("Medicine Reminder app is running successfully with MongoDB.");
});


// 9. Add User
app.post("/users", async (req, res) => {
    const user = new User(req.body);
    const result = await user.save();
    console.log(result);
    res.send("User registered successfully");
});


// 10. Fetch all users
app.get("/users", async (req, res) => {
    const output = await User.find();
    res.send(output);
});


// 11. Add Medicine
app.post("/medicines", async (req, res) => {
    const medicine = new Medicine(req.body);
    const result = await medicine.save();
    console.log(result);
    res.send("Medicine saved successfully");
});


// 12. Fetch all medicines
app.get("/medicines", async (req, res) => {
    const output = await Medicine.find();
    res.send(output);
});


// 13. Fetch Medicine by ID
app.get("/medicines/:id", async (req, res) => {
    const medicine = await Medicine.findById(req.params.id);

    if (!medicine) {
        return res.status(404).json({
            error: "Medicine not found"
        });
    }

    res.send(medicine);
});


// 14. Delete Medicine by ID
app.delete("/medicines/:id", async (req, res) => {
    const result = await Medicine.findByIdAndDelete(req.params.id);

    if (!result) {
        return res.status(404).json({
            error: "Medicine not found"
        });
    }

    res.send("Medicine deleted successfully");
});
// Update Medicine Status
app.put("/medicines/:id", async (req, res) => {
    const result = await Medicine.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true }
    );

    res.send(result);
});