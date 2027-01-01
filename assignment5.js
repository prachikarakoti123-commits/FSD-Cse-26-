
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected Successfully');
    }
    catch (error) {
        console.log('Database connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;

//models/Student.js


const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    age: {
        type: Number,
        required: true,
        min: 18
    },

    course: {
        type: String,
        required: true
    },

    enrollmentDate: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model('Student', studentSchema);

//controllers/studentController.js


const Student = require('../models/Student');
const mongoose = require('mongoose');

// Add Student
exports.addStudent = async (req, res) => {
    try {
        const student = await Student.create(req.body);

        res.status(201).json({
            message: 'Student added successfully',
            student
        });
    }
    catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Email already exists'
            });
        }

        res.status(400).json({ error: error.message });
    }
};

// Get All Students
exports.getStudents = async (req, res) => {
    try {
        const minAge = req.query.minAge;

        const filter = minAge
            ? { age: { $gte: Number(minAge) } }
            : {};

        const students = await Student.find(filter);

        res.status(200).json(students);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get Student By ID
exports.getStudentById = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid student ID'
            });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json(student);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update Student
exports.updateStudent = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid student ID'
            });
        }

        const student = await Student.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json({
            message: 'Student updated successfully',
            student
        });
    }
    catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Email already exists'
            });
        }

        res.status(400).json({ error: error.message });
    }
};

// Delete Student
exports.deleteStudent = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid student ID'
            });
        }

        const student = await Student.findByIdAndDelete(id);

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json({
            message: 'Student deleted successfully'
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//routes/studentRoutes.js


const express = require('express');
const router = express.Router();

const {
    addStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent
} = require('../controllers/studentController');

router.post('/', addStudent);

router.get('/', getStudents);

router.get('/:id', getStudentById);

router.put('/:id', updateStudent);

router.delete('/:id', deleteStudent);

module.exports = router;

//server.js


const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

app.use(express.json());

// Database connection
connectDB();

// Student routes
app.use('/students', require('./routes/studentRoutes'));

app.get('/', (req, res) => {
    res.send('Student Management REST API');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


