const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/test", (req, res) => {
    res.send("TEST OK");
});

app.get("/", (req, res) => {

    const file =
        path.join(
            __dirname,
            "public",
            "index.html"
        );

    if (fs.existsSync(file)) {

        res.sendFile(file);

    } else {

        res.send(
            "index.html NOT FOUND at: " +
            file
        );
    }

});

app.listen(PORT, () => {
    console.log("Server running");
});
