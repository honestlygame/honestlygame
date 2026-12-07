const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {

    const publicFiles = fs.readdirSync(
        path.join(__dirname, "public")
    );

    res.send(`
        <h1>Public Folder Found</h1>
        <pre>${JSON.stringify(publicFiles, null, 2)}</pre>
    `);

});

app.listen(PORT, () => {
    console.log("Server started");
});
