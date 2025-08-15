const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// 設定畫布大小
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// 圖片載入
const birdImg = new Image();
birdImg.src = "bird.png";

const pipeImg = new Image();
pipeImg.src = "pipe.png";

const bgImg = new Image();
bgImg.src = "background.png"; // 或改成 background.png，如果你先修正檔名


// 遊戲參數
let birdY = canvas.height / 2;
let birdVelocity = 0;
const gravity = 0.6;
const jumpStrength = -10;

let pipes = [];
const pipeGap = 200;
const pipeWidth = 60;
const pipeSpeed = 2;

let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let gameRunning = true;

// 控制事件（滑鼠與觸控）
function jump() {
  if (gameRunning) {
    birdVelocity = jumpStrength;
    if (navigator.vibrate) navigator.vibrate(50);
  }
}
document.addEventListener("mousedown", jump);
document.addEventListener("touchstart", jump);

// 重新開始按鈕
document.getElementById("restartBtn").addEventListener("click", () => {
  resetGame();
});

// 建立水管
function createPipe() {
  const topHeight = Math.floor(Math.random() * (canvas.height / 2)) + 50;
  pipes.push({
    x: canvas.width,
    top: topHeight,
    bottom: topHeight + pipeGap,
    scored: false
  });
}

// 畫背景
function drawBackground() {
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
}

// 畫小鳥
function drawBird() {
  ctx.drawImage(birdImg, canvas.width * 0.2, birdY, 40, 40);
}

// 畫水管
function drawPipes() {
  for (let pipe of pipes) {
    ctx.drawImage(pipeImg, pipe.x, 0, pipeWidth, pipe.top);
    ctx.save();
    ctx.translate(pipe.x + pipeWidth / 2, pipe.bottom + (canvas.height - pipe.bottom) / 2);
    ctx.scale(1, -1);
    ctx.drawImage(pipeImg, -pipeWidth / 2, - (canvas.height - pipe.bottom) / 2, pipeWidth, canvas.height - pipe.bottom);
    ctx.restore();
  }
}

// 更新水管
function updatePipes() {
  for (let pipe of pipes) {
    pipe.x -= pipeSpeed;
    if (!pipe.scored && pipe.x + pipeWidth < canvas.width * 0.2) {
      score++;
      pipe.scored = true;
    }
  }

  if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 300) {
    createPipe();
  }

  pipes = pipes.filter(pipe => pipe.x + pipeWidth > 0);
}

// 畫分數
function drawScore() {
  ctx.fillStyle = "white";
  ctx.font = "32px Arial";
  ctx.fillText(`得分：${score}`, 20, 50);
  ctx.fillText(`最高分：${highScore}`, 20, 90);
}

// 碰撞判定
function checkCollision() {
  const birdX = canvas.width * 0.2;
  if (birdY + 40 > canvas.height || birdY < 0) return true;

  for (let pipe of pipes) {
    if (
      birdX + 40 > pipe.x && birdX < pipe.x + pipeWidth &&
      (birdY < pipe.top || birdY + 40 > pipe.bottom)
    ) {
      return true;
    }
  }

  return false;
}

// 遊戲主迴圈
function update() {
  if (!gameRunning) return;

  birdVelocity += gravity;
  birdY += birdVelocity;

  if (checkCollision()) {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    gameRunning = false;
    document.getElementById("gameOver").style.display = "block";
    document.getElementById("scoreDisplay").innerText = `得分：${score}`;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
    }
    document.getElementById("highScoreDisplay").innerText = `最高分：${highScore}`;
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawBird();
  updatePipes();
  drawPipes();
  drawScore();

  requestAnimationFrame(update);
}

// 重設遊戲
function resetGame() {
  birdY = canvas.height / 2;
  birdVelocity = 0;
  pipes = [];
  score = 0;
  gameRunning = true;
  document.getElementById("gameOver").style.display = "none";
  update();
}

// 開始遊戲
bgImg.onload = () => {
  update();
};

