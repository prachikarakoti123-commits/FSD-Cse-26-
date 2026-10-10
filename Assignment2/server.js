const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const filePath = path.join(__dirname, "books.json");

app.use(express.json());
app.use(express.static("public"));


app.get("/api/books", (req, res) => {
    const books = JSON.parse(fs.readFileSync(filePath, "utf8"));
    res.json(books);
});

app.post("/api/books", (req, res) => {
    const books = JSON.parse(fs.readFileSync(filePath, "utf8"));

    const newBook = {
        id: Date.now(),
        title: req.body.title,
        author: req.body.author,
        year: req.body.year
    };

    books.push(newBook);

    fs.writeFileSync(filePath, JSON.stringify(books, null, 2));

    res.json(newBook);
});


app.put("/api/books/:id", (req, res) => {
    const books = JSON.parse(fs.readFileSync(filePath, "utf8"));

    const id = Number(req.params.id);

    const book = books.find(book => book.id === id);

    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    book.title = req.body.title;
    book.author = req.body.author;
    book.year = req.body.year;

    fs.writeFileSync(filePath, JSON.stringify(books, null, 2));

    res.json(book);
});

app.delete("/api/books/:id", (req, res) => {
    let books = JSON.parse(fs.readFileSync(filePath, "utf8"));

    const id = Number(req.params.id);

    books = books.filter(book => book.id !== id);

    fs.writeFileSync(filePath, JSON.stringify(books, null, 2));

    res.json({ message: "Book deleted successfully" });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});