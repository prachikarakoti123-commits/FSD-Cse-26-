const express = require('express');
const app = express();

app.use(express.json());

let students = [
    { id: 1, name: "Prachi" },
    { id: 2, name: "Rahul" }
];

// GET
app.get('/students', (req, res) => {
    res.json(students);
});

// POST
app.post('/students', (req, res) => {
    students.push(req.body);
    res.send("Student added successfully");
});

// PUT
app.put('/students/:id', (req, res) => {
    const id = parseInt(req.params.id);

    const student = students.find(s => s.id === id);

    if (student) {
        student.name = req.body.name;
        res.send("Student updated");
    } else {
        res.status(404).send("Student not found");
    }
});

// DELETE
app.delete('/students/:id', (req, res) => {
    const id = parseInt(req.params.id);

    students = students.filter(s => s.id !== id);

    res.send("Student deleted");
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});