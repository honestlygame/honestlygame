const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

/*
==================================================
STATIC FILES
==================================================
*/

app.use(
    express.static(
        path.join(
            __dirname,
            "public"
        )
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

/*
==================================================
GAME ROOMS
==================================================
*/

const rooms = {};

/*
==================================================
HELPERS
==================================================
*/

function generateRoomCode() {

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

function getPlayers(roomCode) {

    if (!rooms[roomCode]) {
        return [];
    }

    return rooms[
        roomCode
    ].players.map(
        player => ({
            id: player.id,
            name: player.name
        })
    );
}

/*
==================================================
SOCKET.IO
==================================================
*/

io.on(
    "connection",
    socket => {


        socket.on(
    "getPlayers",
    roomCode => {

        const room =
            rooms[roomCode];

        if (!room) {

            console.log(
                "Room not found:",
                roomCode
            );

            return;
        }

        socket.emit(
            "playerList",
            getPlayers(
                roomCode
            )
        );
    }
);

        
        console.log(
            "Connected:",
            socket.id
        );

        /*
        CREATE GAME
        */

        socket.on(
            "createGame",
            data => {

                let roomCode;

                do {

                    roomCode =
                        generateRoomCode();

                }
                while (
                    rooms[roomCode]
                );

                rooms[roomCode] = {

                    code:
                        roomCode,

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

                console.log(
                    "Created:",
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
                    getPlayers(
                        roomCode
                    )
                );
            }
        );

        /*
        JOIN GAME
        */

        socket.on(
    "joinGame",
    data => {

        console.log(
            "JOIN REQUEST:",
            data
        );

        const roomCode =
            data.code;

        const room =
            rooms[roomCode];

        if (!room) {

            console.log(
                "ROOM NOT FOUND"
            );

            socket.emit(
                "errorMessage",
                "Game not found"
            );

            return;
        }

        room.players.push({

            id: socket.id,
            name: data.name

        });

        socket.join(
            roomCode
        );

        console.log(
            "JOIN SUCCESS"
        );

        socket.emit(
            "joinedGame",
            roomCode
        );

        io.to(
            roomCode
        ).emit(
            "playerList",
            getPlayers(
                roomCode
            )
        );
    }
);

        /*
        START GAME
        */

        socket.on(
            "startGame",
            roomCode => {

                const room =
                    rooms[
                        roomCode
                    ];

                if (!room) {
                    return;
                }

                if (
                    room.hostId !==
                    socket.id
                ) {

                    socket.emit(
                        "errorMessage",
                        "Only host can start the game"
                    );

                    return;
                }

                io.to(
                    roomCode
                ).emit(
                    "gameStarted"
                );
            }
        );
        socket.on(
    "getPlayers",
    roomCode => {

        const room =
            rooms[roomCode];

        if (!room)
            return;

        socket.emit(
            "playerList",
            getPlayers(
                roomCode
            )
        );
    }
);

        

        /*
        DISCONNECT
        */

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
                                player =>
                                    player.id !==
                                    socket.id
                            );

                        if (
                            room.players.length === 0
                        ) {

                            delete rooms[
                                roomCode
                            ];

                            console.log(
                                `Deleted room ${roomCode}`
                            );
                        }
                        else {

                            io.to(
                                roomCode
                            ).emit(
                                "playerList",
                                getPlayers(
                                    roomCode
                                )
                            );
                        }
                    }
                );

                console.log(
                    "Disconnected:",
                    socket.id
                );
            }
        );

    }
);

/*
==================================================
START SERVER
==================================================
*/

server.listen(
    PORT,
    () => {

        console.log(
            `Honestly running on port ${PORT}`
        );

    }
);
