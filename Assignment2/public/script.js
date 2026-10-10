let editingId = null;

async function loadBooks() {
    const response = await fetch("/api/books");
    const books = await response.json();

    const bookList = document.getElementById("bookList");

    bookList.innerHTML = "";

    if (books.length === 0) {
        bookList.innerHTML = "<p>No books available.</p>";
        return;
    }

    books.forEach(book => {
        bookList.innerHTML += `
            <div class="book-card">
                <h3>${book.title}</h3>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Year:</strong> ${book.year}</p>

                <button class="edit-btn" onclick="editBook(${book.id})">
                    Edit
                </button>

                <button class="delete-btn" onclick="deleteBook(${book.id})">
                    Delete
                </button>
            </div>
        `;
    });
}

async function addBook() {

    const title = document.getElementById("title").value;
    const author = document.getElementById("author").value;
    const year = document.getElementById("year").value;

    if (!title || !author || !year) {
        alert("Please fill all fields");
        return;
    }

    if (editingId === null) {

        await fetch("/api/books", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                author: author,
                year: year
            })
        });

    } else {

        await fetch(`/api/books/${editingId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                author: author,
                year: year
            })
        });

        editingId = null;

        document.getElementById("formTitle").innerText = "Add New Book";
        document.getElementById("submitBtn").innerText = "Add Book";
        document.getElementById("cancelBtn").style.display = "none";
    }

    clearForm();
    loadBooks();
}

async function editBook(id) {

    const response = await fetch("/api/books");
    const books = await response.json();

    const book = books.find(book => book.id === id);

    document.getElementById("title").value = book.title;
    document.getElementById("author").value = book.author;
    document.getElementById("year").value = book.year;

    editingId = id;

    document.getElementById("formTitle").innerText = "Update Book";
    document.getElementById("submitBtn").innerText = "Update Book";
    document.getElementById("cancelBtn").style.display = "inline-block";

    window.scrollTo(0, 0);
}

async function deleteBook(id) {

    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    await fetch(`/api/books/${id}`, {
        method: "DELETE"
    });

    loadBooks();
}


function clearForm() {
    document.getElementById("title").value = "";
    document.getElementById("author").value = "";
    document.getElementById("year").value = "";
}

function cancelEdit() {

    editingId = null;

    clearForm();

    document.getElementById("formTitle").innerText = "Add New Book";
    document.getElementById("submitBtn").innerText = "Add Book";
    document.getElementById("cancelBtn").style.display = "none";
}

loadBooks();