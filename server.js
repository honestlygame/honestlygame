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

            socket.emit(
                "errorMessage",
                "Room not found"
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

        const playerName =
            data.name.trim();

        /*
        VALIDATE NAME
        */

        if (
            playerName.length === 0
        ) {

            socket.emit(
                "errorMessage",
                "Please enter a name"
            );

            return;
        }

        if (
            playerName.length > 20
        ) {

            socket.emit(
                "errorMessage",
                "Name must be 20 characters or fewer"
            );

            return;
        }

        /*
        VALIDATE ROUNDS
        */

        const rounds =
            parseInt(
                data.rounds
            );

        if (
            ![10, 20, 30]
            .includes(rounds)
        ) {

            socket.emit(
                "errorMessage",
                "Invalid round count"
            );

            return;
        }

        /*
        CREATE ROOM
        */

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

            rounds,

            players: [
                {
                    id:
                        socket.id,

                    name:
                        playerName
                }
            ]
        };

        socket.join(
            roomCode
        );

        console.log(
            `Created room ${roomCode}`
        );

        console.log(
            `Host: ${playerName}`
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

        const roomCode =
            data.code
                .trim()
                .toUpperCase();

        const room =
            rooms[roomCode];

        if (!room) {

            socket.emit(
                "errorMessage",
                "Game not found"
            );

            return;
        }

        /*
        VALIDATE NAME
        */

        const playerName =
            data.name.trim();

        if (
            playerName.length === 0
        ) {

            socket.emit(
                "errorMessage",
                "Please enter a name"
            );

            return;
        }

        if (
            playerName.length > 20
        ) {

            socket.emit(
                "errorMessage",
                "Name must be 20 characters or fewer"
            );

            return;
        }

        /*
        CHECK FOR DUPLICATE NAME
        */

        const existingPlayer =
            room.players.find(
                player =>
                    player.name
                        .trim()
                        .toLowerCase() ===
                    playerName
                        .toLowerCase()
            );

        if (
            existingPlayer
        ) {

            socket.emit(
                "errorMessage",
                "That name is already being used. Please choose another."
            );

            return;
        }

        /*
        ADD PLAYER
        */

        room.players.push({

            id:
                socket.id,

            name:
                playerName

        });

        socket.join(
            roomCode
        );

        console.log(
            `${playerName} joined ${roomCode}`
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
