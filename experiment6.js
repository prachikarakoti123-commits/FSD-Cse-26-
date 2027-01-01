const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

function sendPage(file, res) {
    fs.readFile(path.join(__dirname, 'pages', file), 'utf8',
        (err, data) => {
            if (err) {
                return res.status(404).send("Page not found");
            }

            res.send(data);
        }
    );
}

app.get('/', (req, res) => {
    sendPage('home.html', res);
});

app.get('/about', (req, res) => {
    sendPage('about.html', res);
});

app.get('/contact', (req, res) => {
    sendPage('contact.html', res);
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});