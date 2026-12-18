console.log("GAME.JS LOADED");

const roomCode =
    localStorage.getItem(
        "roomCode"
    );

const isHost =
    localStorage.getItem(
        "isHost"
    ) === "true";

const playerName = localStorage.getItem("playerName");

/*
========================================
REJOIN GAME AFTER PAGE REDIRECT
========================================
*/

socket.on("connect", () => {

    console.log("Connected:", socket.id);

    socket.emit("rejoinGame", {
        roomCode: roomCode,
        playerName: playerName
    });

});

socket.on("rejoinSuccess", data => {

    console.log("Rejoined game:", data.roomCode);

    if (data.isHost) {

        document.getElementById("startBtn")
            .style.display = "block";

    } else {

        document.getElementById("startBtn")
            .style.display = "none";
    }

});

socket.on("errorMessage", message => {

    document.getElementById("status")
        .textContent = message;

    console.error(message);

});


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


/*
========================================
INQUISITOR ROULETTE
========================================
*/

const rouletteScreen =
    document.getElementById("rouletteScreen");

const rouletteMessage =
    document.getElementById("rouletteMessage");

let flashTimeout;

socket.on("rouletteStart", () => {

    clearTimeout(flashTimeout);

    rouletteScreen.className = "active";

    rouletteMessage.textContent =
        "Watch your screen...";
});

socket.on("flashRed", duration => {

    clearTimeout(flashTimeout);

    rouletteScreen.classList.add("red-flash");

    rouletteMessage.textContent = "";

    if (navigator.vibrate) {
        navigator.vibrate(80);
    }

    flashTimeout = setTimeout(() => {

        rouletteScreen.classList.remove("red-flash");

    }, duration);
});

socket.on("inquisitorSelected", data => {

    clearTimeout(flashTimeout);

    rouletteScreen.classList.remove("red-flash");

    if (data.id === socket.id) {

        rouletteScreen.classList.add("inquisitor");

        rouletteMessage.textContent =
            "YOU ARE THE INQUISITOR!";

        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 300]);
        }

    } else {

        rouletteMessage.textContent =
            data.name + " IS THE INQUISITOR!";
    }
});

socket.on("rouletteFinished", () => {

    rouletteScreen.className = "";

});
