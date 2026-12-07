console.log("GAME.JS LOADED");

const roomCode =
    localStorage.getItem(
        "roomCode"
    );

const isHost =
    localStorage.getItem(
        "isHost"
    ) === "true";

document.getElementById(
    "roomId"
).innerText = roomCode;

if (isHost) {

    document.getElementById(
        "startBtn"
    ).style.display = "block";
}

document.getElementById(
    "startBtn"
).addEventListener(
    "click",
    () => {

        socket.emit(
            "startGame",
            roomCode
        );

    }
);

socket.on(
    "playerList",
    players => {

        console.log(
            "PLAYER LIST RECEIVED",
            players
        );

        const list =
            document.getElementById(
                "players"
            );

        list.innerHTML = "";

        players.forEach(
            player => {

                const li =
                    document.createElement(
                        "li"
                    );

                li.innerText =
                    player.name;

                list.appendChild(
                    li
                );
            }
        );
    }
);

socket.emit(
    "getPlayers",
    roomCode
);
