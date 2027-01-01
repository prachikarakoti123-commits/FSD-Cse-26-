const express = require('express');
const mongoose = require('mongoose');

const app = express();

app.use(express.json());

// Connect MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/studentDB')
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Create Schema
const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String
});

// Create Model
const Student = mongoose.model('Student', studentSchema);

// POST - Add student
app.post('/students', async (req, res) => {
    const student = new Student(req.body);
    await student.save();

    res.send("Student added successfully");
});

// GET - Retrieve all students
app.get('/students', async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// PUT - Update student by ID
app.put('/students/:id', async (req, res) => {
    const student = await Student.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );

    if (!student) {
        return res.status(404).send("Student not found");
    }

    res.json(student);
});

// DELETE - Delete student by ID
app.delete('/students/:id', async (req, res) => {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
        return res.status(404).send("Student not found");
    }

    res.send("Student deleted successfully");
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});