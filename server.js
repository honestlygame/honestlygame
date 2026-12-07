const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

app.get("/test", (req, res) => {
    res.send("Honestly server is running");
});

const rooms = {};

let questions = [];

try {

    questions = JSON.parse(
        fs.readFileSync(
            "./questions.json",
            "utf8"
        )
    );

}
catch {

    questions = [];
}

function code() {

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let result = "";

    for (let i = 0; i < 6; i++) {

        result += chars[
            Math.floor(
                Math.random() *
                chars.length
            )
        ];
    }

    return result;
}

function roomPlayers(room) {

    return room.players.map(
        p => ({
            id: p.id,
            name: p.name
        })
    );
}

io.on(
    "connection",
    socket => {

        console.log(
            "Connected",
            socket.id
        );

        socket.on(
            "createGame",
            data => {

                let roomCode;

                do {

                    roomCode =
                        code();

                } while (
                    rooms[roomCode]
                );

                rooms[roomCode] = {

                    code: roomCode,

                    hostId:
                        socket.id,

                    rounds:
                        data.rounds,

                    players: [
                        {
                            id:
                                socket.id,

                            name:
                                data.name
                        }
                    ]
                };

                socket.join(
                    roomCode
                );

                socket.emit(
                    "gameCreated",
                    roomCode
                );

                io.to(
                    roomCode
                ).emit(
                    "playerList",
                    roomPlayers(
                        rooms[
                            roomCode
                        ]
                    )
                );
            }
        );

        socket.on(
            "joinGame",
            data => {

                const room =
                    rooms[data.code];

                if (
                    !room
                ) {

                    socket.emit(
                        "errorMessage",
                        "Game not found"
                    );

                    return;
                }

                room.players.push({

                    id:
                        socket.id,

                    name:
                        data.name
                });

                socket.join(
                    room.code
                );

                io.to(
                    room.code
                ).emit(
                    "playerList",
                    roomPlayers(
                        room
                    )
                );
            }
        );

        socket.on(
            "startGame",
            roomCode => {

                const room =
                    rooms[
                        roomCode
                    ];

                if (
                    !room
                ) return;

                const randomPlayer =
                    room.players[
                        Math.floor(
                            Math.random() *
                            room.players
                                .length
                        )
                    ];

                const question =
                    questions[
                        Math.floor(
                            Math.random() *
                            questions.length
                        )
                    ];

                io.to(
                    roomCode
                ).emit(
                    "gameStarted"
                );

                io.to(
                    roomCode
                ).emit(
                    "question",
                    question
                );

                io.to(
                    randomPlayer.id
                ).emit(
                    "youAreInquisitor"
                );
            }
        );

        socket.on(
            "disconnect",
            () => {

                Object.keys(
                    rooms
                ).forEach(
                    roomCode => {

                        const room =
                            rooms[
                                roomCode
                            ];

                        room.players =
                            room.players.filter(
                                p =>
                                    p.id !==
                                    socket.id
                            );

                        if (
                            room.players.length ===
                            0
                        ) {

                            delete rooms[
                                roomCode
                            ];
                        }
                    }
                );
            }
        );
    }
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

server.listen(
    PORT,
    () => {

        console.log(
            "Honestly running on",
            PORT
        );
    }
);
