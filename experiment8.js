

// 1. Insert 5 student records
db.students.insertMany([
  { name: "Aarav", age: 19, course: "CSE", grade: "A" },
  { name: "Priya", age: 22, course: "ECE", grade: "A+" },
  { name: "Rohan", age: 21, course: "IT", grade: "B+" },
  { name: "Sneha", age: 20, course: "ME", grade: "A" },
  { name: "Kabir", age: 23, course: "CSE", grade: "B" }
]);

// 2. Find all students older than 20
db.students.find({ age: { $gt: 20 } });

// 3. Update a student's age using $set
db.students.updateOne({ name: "Aarav" }, { $set: { age: 20 } });

// 4. Delete one student
db.students.deleteOne({ name: "Kabir" });