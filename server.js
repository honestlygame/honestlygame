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

        /*
========================================
RECONNECT PLAYER TO ROOM
========================================
*/

socket.on("rejoinGame", data => {

    const roomCode = String(data.roomCode || "")
        .trim()
        .toUpperCase();

    const playerName = String(data.playerName || "")
        .trim();

    const room = rooms[roomCode];

    if (!room) {
        socket.emit(
            "errorMessage",
            "Game room not found."
        );
        return;
    }

    const player = room.players.find(
        p => p.name.toLowerCase() === playerName.toLowerCase()
    );

    if (!player) {
        socket.emit(
            "errorMessage",
            "Player not found in this game."
        );
        return;
    }

    const oldSocketId = player.id;

    // Update the player's socket connection
    player.id = socket.id;

    // Restore host privileges if this was the host
    if (room.hostId === oldSocketId) {
        room.hostId = socket.id;
    }

    // Add the new connection to the game room
    socket.join(roomCode);

    // Confirm successful reconnection
    socket.emit("rejoinSuccess", {
        roomCode: roomCode,
        isHost: room.hostId === socket.id
    });

    // Update everyone's player list
    io.to(roomCode).emit(
        "playerList",
        getPlayers(roomCode)
    );

    console.log(
        `${playerName} rejoined room ${roomCode}`
    );

});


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

       /*
==================================================
START GAME
==================================================
*/

socket.on("startGame", roomCode => {

    // Find the game room
    const room = rooms[roomCode];

    // Check room exists
    if (!room) {

        socket.emit(
            "errorMessage",
            "Game room not found."
        );

        return;
    }

    // Only the host can start the game
    if (room.hostId !== socket.id) {

        socket.emit(
            "errorMessage",
            "Only the host can start the game."
        );

        return;
    }

    // Require at least 3 players
    if (room.players.length < 3) {

        socket.emit(
            "errorMessage",
            "At least 3 players are required to start."
        );

        return;
    }

    // Prevent the game from being started twice
    if (room.gameStarted || room.selectingInquisitor) {

        socket.emit(
            "errorMessage",
            "The game has already started."
        );

        return;
    }

    // Mark game as started
    room.gameStarted = true;

    // Set round number
    room.currentRound = 1;

    console.log(
        `Game started in room ${roomCode}`
    );

    console.log(
        `Players: ${room.players.length}`
    );

    // Notify everyone that the game is starting
    io.to(roomCode).emit(
        "gameStarted",
        {
            round: room.currentRound,
            totalRounds: room.rounds
        }
    );

    // Start the red-flash Inquisitor roulette
    runInquisitorRoulette(roomCode);

});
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
========================================
SERVER CONTROLLED ROULETTE
========================================
*/

function runInquisitorRoulette(roomCode) {

    const room = rooms[roomCode];

    if (!room) return;

    const players = room.players;

    if (players.length < 3) return;

    // Choose the eventual inquisitor.
    const winner = players[
        Math.floor(Math.random() * players.length)
    ];

    let currentPlayer = null;

    // Flash durations increase gradually.
    const timings = [
        130, 140, 150, 160, 180,
        200, 220, 250, 280, 320,
        360, 420, 480, 560, 650,
        750, 900, 1100, 1400
    ];

    let position = 0;

    // Block repeated starts.
    room.selectingInquisitor = true;

    io.to(roomCode).emit("rouletteStart");

    function nextFlash() {

        if (position >= timings.length) {

            io.to(roomCode).emit(
                "inquisitorSelected",
                {
                    id: winner.id,
                    name: winner.name
                }
            );

            room.inquisitorId = winner.id;

            room.selectingInquisitor = false;

            // Keep the result visible briefly.
            setTimeout(() => {

                io.to(roomCode).emit(
                    "rouletteFinished"
                );

            }, 3000);

            return;
        }

        let selected;

        if (position === timings.length - 1) {

            selected = winner;

        } else {

            const candidates = players.filter(
                p => p.id !== currentPlayer?.id
            );

            selected = candidates[
                Math.floor(Math.random() * candidates.length)
            ];
        }

        currentPlayer = selected;

        const duration = timings[position];

        // Flash only one phone.
        io.to(selected.id).emit(
            "flashRed",
            Math.max(100, duration - 40)
        );

        position++;

        setTimeout(nextFlash, duration);
    }

    nextFlash();
}

        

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
