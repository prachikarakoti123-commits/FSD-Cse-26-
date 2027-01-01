const fs = require('fs');

// CREATE file
fs.writeFileSync('student.txt', 'Hello Node.js');

// READ file
const data = fs.readFileSync('student.txt', 'utf8');
console.log("File Content:", data);

// UPDATE file
fs.appendFileSync('student.txt', '\nWelcome to File System');
console.log("File updated");

// READ updated file
console.log(fs.readFileSync('student.txt', 'utf8'));

// DELETE file
fs.unlinkSync('student.txt');
console.log("File deleted successfully");