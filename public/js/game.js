alert("GAME.JS IS RUNNING");

console.log("GAME.JS IS RUNNING");

const roomCode =
    localStorage.getItem(
        "roomCode"
    );

alert(
    "Room Code = " +
    roomCode
);

document.getElementById(
    "roomId"
).innerText = roomCode;
