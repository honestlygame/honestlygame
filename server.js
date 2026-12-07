const express = require("express");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);

app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "index.html"
        )
    );

});

app.get("/test", (req, res) => {

    res.send(
        "Honestly server is running"
    );

});

app.listen(PORT, () => {

    console.log(
        `Server running on ${PORT}`
    );

});
