const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const { MongoClient, ObjectId } = require("mongodb");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Connect frontend files
app.use(express.static(path.join(__dirname, "../frontend/public")));

const client = new MongoClient(process.env.MONGODB_URI);

let students;

// Start server and connect to MongoDB
async function startServer() {
    try {
        await client.connect();

        const db = client.db(process.env.DB_NAME);
        students = db.collection("students");

        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed:", error);
    }
}

// Get all students
app.get("/api/students", async(req, res) => {
    try {
        const data = await students.find({}).toArray();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch students" });
    }
});

// Add a student
app.post("/api/students", async(req, res) => {
    try {
        const { name, email, course, year, phone } = req.body;

        if (!name || !email || !course || !year) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const newStudent = {
            name,
            email,
            course,
            year,
            phone,
            createdAt: new Date()
        };

        const result = await students.insertOne(newStudent);

        res.status(201).json({
            message: "Student added successfully",
            _id: result.insertedId,
            ...newStudent
        });
    } catch (error) {
        res.status(500).json({ message: "Unable to add student" });
    }
});

// Update a student
app.put("/api/students/:id", async(req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        const { name, email, course, year, phone } = req.body;

        const result = await students.updateOne({ _id: new ObjectId(id) }, {
            $set: { name, email, course, year, phone }
        });

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({ message: "Student updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Unable to update student" });
    }
});

// Delete a student
app.delete("/api/students/:id", async(req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        const result = await students.deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({ message: "Student deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Unable to delete student" });
    }
});

startServer();