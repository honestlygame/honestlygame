const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);

io.on("connection", socket => {

    console.log(
        "Connected:",
        socket.id
    );

});

server.listen(PORT, () => {

    console.log(
        `Server running on ${PORT}`
    );

});
socket.on(
    "createGame",
    data => {

        // create room

        socket.emit(
            "gameCreated",
            roomCode
        );

    }
);
socket.on(
    "joinGame",
    data => {

        // join room

        socket.emit(
            "joinedGame",
            data.code
        );

    }
);
