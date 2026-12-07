console.log("GAME.JS LOADED");
alert("GAME.JS LOADED");

const roomCode =
localStorage.getItem(
"roomCode"
);

const isHost =
localStorage.getItem(
"isHost"
) === "true";

document
.getElementById(
"roomId"
)
.innerText =
roomCode;

if(isHost){

document
.getElementById(
"startBtn"
)
.style.display =
"block";
}

document
.getElementById(
"startBtn"
)
.addEventListener(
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

socket.on(
"gameStarted",
() => {

document
.getElementById(
"status"
)
.innerText =
"Game Started";

}
);

socket.on(
"youAreInquisitor",
() => {

document.body.style.background =
"#ff0000";

document.body.style.color =
"white";

document
.getElementById(
"status"
)
.innerText =
"YOU ARE THE INQUISITOR";

}
);

socket.on(
"question",
question => {

document
.getElementById(
"questionBox"
)
.style.display =
"block";

document
.getElementById(
"questionText"
)
.innerText =
question.question;

}
);
const roomCode =
    localStorage.getItem(
        "roomCode"
    );

socket.emit(
    "getPlayers",
    roomCode
);

alert("GAME.JS LOADED")

console.log("GAME.JS LOADED");

socket.emit(
    "getPlayers",
    roomCode
);
