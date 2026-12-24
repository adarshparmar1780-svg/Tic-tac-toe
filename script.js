const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

const boardEl = document.getElementById("board");
const cells = [...document.querySelectorAll(".cell")];
const statusEl = document.getElementById("status");
const scoreEls = {
  X: document.getElementById("score-x"),
  O: document.getElementById("score-o"),
  D: document.getElementById("score-d")
};

let board = Array(9).fill("");
let current = "X";
let mode = "pvp";
let locked = false;
const scores = { X: 0, O: 0, D: 0 };

function winningLine(b, player) {
  return WINS.find(line => line.every(i => b[i] === player)) || null;
}

function setStatus(text) {
  statusEl.textContent = text;
}

function render() {
  cells.forEach((cell, i) => {
    cell.textContent = board[i];
    cell.className = "cell" + (board[i] ? " " + board[i].toLowerCase() : "");
    cell.setAttribute(
      "aria-label",
      "Row " + (Math.floor(i / 3) + 1) + ", column " + (i % 3 + 1) + (board[i] ? ", " + board[i] : ", empty")
    );
    cell.disabled = locked || board[i] !== "";
  });
}

function endRound(result, line) {
  locked = true;
  if (line) line.forEach(i => cells[i].classList.add("win"));

  if (result === "D") {
    scores.D++;
    setStatus("It's a draw!");
  } else {
    scores[result]++;
    setStatus(`Player ${result} wins!`);
  }
  scoreEls[result].textContent = scores[result];
  cells.forEach(cell => (cell.disabled = true));
}

function move(index, player) {
  board[index] = player;
  render();

  const line = winningLine(board, player);
  if (line) {
    endRound(player, line);
    return true;
  }
  if (board.every(v => v !== "")) {
    endRound("D", null);
    return true;
  }
  return false;
}

// Simple opponent: win if possible, otherwise block, otherwise take
// centre > a corner > any remaining square.
function computerPick() {
  const empty = board.map((v, i) => (v === "" ? i : -1)).filter(i => i !== -1);

  for (const player of ["O", "X"]) {
    for (const i of empty) {
      const test = [...board];
      test[i] = player;
      if (winningLine(test, player)) return i;
    }
  }

  if (board[4] === "") return 4;
  const corners = [0, 2, 6, 8].filter(i => board[i] === "");
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

function handleClick(event) {
  const cell = event.target.closest(".cell");
  if (!cell || locked) return;

  const index = Number(cell.dataset.index);
  if (board[index] !== "") return;

  const finished = move(index, current);
  if (finished) return;

  if (mode === "cpu") {
    current = "O";
    locked = true;
    render();
    setStatus("Computer is thinking...");
    setTimeout(() => {
      locked = false;
      const done = move(computerPick(), "O");
      if (!done) {
        current = "X";
        setStatus("Your turn (X)");
        render();
      }
    }, 400);
  } else {
    current = current === "X" ? "O" : "X";
    setStatus(`Player ${current}'s turn`);
    render();
  }
}

function newRound() {
  board = Array(9).fill("");
  current = "X";
  locked = false;
  setStatus(mode === "cpu" ? "Your turn (X)" : "Player X's turn");
  render();
}

boardEl.addEventListener("click", handleClick);
document.getElementById("restart").addEventListener("click", newRound);

document.getElementById("reset-score").addEventListener("click", () => {
  scores.X = scores.O = scores.D = 0;
  Object.keys(scores).forEach(k => (scoreEls[k].textContent = "0"));
  newRound();
});

document.querySelectorAll(".mode-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".mode-btn.active").classList.remove("active");
    btn.classList.add("active");
    mode = btn.dataset.mode;
    newRound();
  });
});

newRound();
