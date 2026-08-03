const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const overlay = document.getElementById("overlay");
const pauseOverlay = document.getElementById("pauseOverlay");
const statusTitle = document.getElementById("statusTitle");
const powerUpText = document.getElementById("powerUpText");

const grid = 20;
let count = 0;
let score = 0;
let speedSetting = 4;
let gameActive = false;
let isPaused = false;
let highScore = localStorage.getItem("snakeHighScore") || 0;
highScoreEl.textContent = highScore;

let snake = { x: 160, y: 160, dx: grid, dy: 0, cells: [], maxCells: 4 };
let food = { x: 320, y: 320, isGolden: false };

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

function spawnFood() {
  food.x = getRandomInt(0, 20) * grid;
  food.y = getRandomInt(0, 20) * grid;
  food.isGolden = Math.random() < 0.2;
}

function loop() {
  if (!gameActive || isPaused) return;
  requestAnimationFrame(loop);

  if (++count < speedSetting) return;
  count = 0;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  snake.x += snake.dx;
  snake.y += snake.dy;

  // Wall wrap logic
  if (snake.x < 0) snake.x = canvas.width - grid;
  else if (snake.x >= canvas.width) snake.x = 0;
  if (snake.y < 0) snake.y = canvas.height - grid;
  else if (snake.y >= canvas.height) snake.y = 0;

  snake.cells.unshift({ x: snake.x, y: snake.y });
  if (snake.cells.length > snake.maxCells) snake.cells.pop();

  // Draw Food
  ctx.fillStyle = food.isGolden ? "#FFD700" : "#ff4d4d";
  if (food.isGolden) {
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#FFD700";
  }
  ctx.fillRect(food.x, food.y, grid - 1, grid - 1);
  ctx.shadowBlur = 0;

  // Draw Snake
  snake.cells.forEach(function (cell, index) {
    // If it's the first cell (index 0), it's the head
    ctx.fillStyle = index === 0 ? "#FFFFFF" : "#00FF41";
    ctx.fillRect(cell.x, cell.y, grid - 1, grid - 1);

    if (cell.x === food.x && cell.y === food.y) {
      snake.maxCells++;
      if (food.isGolden) {
        score += 50;
        showMsg("GOLDEN +50!");
      } else {
        score += 10;
      }
      scoreEl.textContent = score;
      spawnFood();
    }

    // Collision check
    for (let i = index + 1; i < snake.cells.length; i++) {
      if (cell.x === snake.cells[i].x && cell.y === snake.cells[i].y)
        gameOver();
    }
  });
}

function togglePause() {
  if (!gameActive) return;
  isPaused = !isPaused;
  if (isPaused) {
    pauseOverlay.classList.remove("hidden");
  } else {
    pauseOverlay.classList.add("hidden");
    requestAnimationFrame(loop);
  }
}

function showMsg(msg) {
  powerUpText.textContent = msg;
  setTimeout(() => {
    powerUpText.textContent = "";
  }, 2000);
}

function startGame(speed) {
  speedSetting = speed;
  gameActive = true;
  isPaused = false;
  overlay.classList.add("hidden");
  pauseOverlay.classList.add("hidden");
  resetSnake();
  spawnFood();
  requestAnimationFrame(loop);
}

function gameOver() {
  gameActive = false;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snakeHighScore", highScore);
    highScoreEl.textContent = highScore;
  }
  statusTitle.textContent = "GAME OVER";
  overlay.classList.remove("hidden");
}

function resetSnake() {
  snake = { x: 160, y: 160, dx: grid, dy: 0, cells: [], maxCells: 4 };
  score = 0;
  scoreEl.textContent = score;
}

document.addEventListener("keydown", function (e) {
  if (e.code === "Space") {
    togglePause();
    e.preventDefault();
  }
  if (isPaused) return;

  if (e.key === "ArrowLeft" && snake.dx === 0) {
    snake.dx = -grid;
    snake.dy = 0;
  } else if (e.key === "ArrowUp" && snake.dy === 0) {
    snake.dy = -grid;
    snake.dx = 0;
  } else if (e.key === "ArrowRight" && snake.dx === 0) {
    snake.dx = grid;
    snake.dy = 0;
  } else if (e.key === "ArrowDown" && snake.dy === 0) {
    snake.dy = grid;
    snake.dx = 0;
  }
});
