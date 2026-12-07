const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/test", (req, res) => {
    res.send("TEST OK");
});



app.get("/", (req, res) => {

    const files = fs.readdirSync(__dirname);

    res.send(`
        <pre>
${JSON.stringify(files, null, 2)}
        </pre>
    `);

});

app.listen(PORT, () => {
    console.log("Server running");
});
