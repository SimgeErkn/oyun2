const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const overlay = document.getElementById('game-overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMsg = document.getElementById('overlay-msg');

// Assets
const rabbitImg = new Image();
rabbitImg.src = 'rabbit.png';
const eggImg = new Image();
eggImg.src = 'egg.png';

// Audio Context for sound synthesis
let audioCtx;
function playEggCrackSound() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
}

// Game Settings
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let rabbit = [
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 }
];

let egg = { x: 5, y: 5 };
let dx = 0;
let dy = -1;
let score = 0;
let highScore = localStorage.getItem('rabbitHighScore') || 0;
let gameRunning = false;
let gameSpeed = 120;

highScoreElement.textContent = String(highScore).padStart(3, '0');

function initGame() {
    rabbit = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 }
    ];
    dx = 0;
    dy = -1;
    score = 0;
    scoreElement.textContent = "000";
    spawnEgg();
}

function spawnEgg() {
    egg = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    rabbit.forEach(part => {
        if (part.x === egg.x && part.y === egg.y) spawnEgg();
    });
}

function main() {
    if (!gameRunning) return;

    setTimeout(function onTick() {
        clearCanvas();
        drawEgg();
        moveRabbit();
        drawRabbit();
        checkGameOver();
        main();
    }, gameSpeed);
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function drawRabbit() {
    rabbit.forEach((part, index) => {
        const isHead = index === 0;

        if (isHead) {
            // Draw rabbit head with a slight glow
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'white';
            ctx.drawImage(rabbitImg, part.x * gridSize - 5, part.y * gridSize - 5, gridSize + 10, gridSize + 10);
            ctx.shadowBlur = 0;
        } else {
            // Shiny trail/body
            const alpha = 1 - (index / rabbit.length) * 0.7;
            ctx.fillStyle = `rgba(246, 211, 101, ${alpha})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#f6d365';

            const w = gridSize - 4;
            const h = gridSize - 4;
            const x = part.x * gridSize + 2;
            const y = part.y * gridSize + 2;

            ctx.beginPath();
            ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    });
}

function moveRabbit() {
    const head = { x: rabbit[0].x + dx, y: rabbit[0].y + dy };
    rabbit.unshift(head);

    if (head.x === egg.x && head.y === egg.y) {
        score += 1;
        scoreElement.textContent = String(score).padStart(3, '0');
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = String(highScore).padStart(3, '0');
            localStorage.setItem('rabbitHighScore', highScore);
        }
        playEggCrackSound();
        spawnEgg();
        if (gameSpeed > 60) gameSpeed -= 2;
    } else {
        rabbit.pop();
    }
}

function drawEgg() {
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0844';
    ctx.drawImage(eggImg, egg.x * gridSize - 2, egg.y * gridSize - 2, gridSize + 4, gridSize + 4);
    ctx.shadowBlur = 0;
}

function checkGameOver() {
    const head = rabbit[0];

    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
    }

    for (let i = 1; i < rabbit.length; i++) {
        if (head.x === rabbit[i].x && head.y === rabbit[i].y) {
            gameOver();
        }
    }
}

function gameOver() {
    gameRunning = false;
    overlay.classList.remove('hidden');
    overlayTitle.textContent = "YAKALANDIN!";
    overlayMsg.textContent = `${score} Yumurta topladın. Çok yakındın!`;
    startBtn.textContent = "TEKRAR KOŞ!";
}

function handleKeyPress(e) {
    if (!gameRunning) return;

    const LEFT = 37;
    const UP = 38;
    const RIGHT = 39;
    const DOWN = 40;

    const keyPressed = e.keyCode;
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    if (keyPressed === LEFT && !goingRight) {
        dx = -1;
        dy = 0;
    }
    if (keyPressed === UP && !goingDown) {
        dx = 0;
        dy = -1;
    }
    if (keyPressed === RIGHT && !goingLeft) {
        dx = 1;
        dy = 0;
    }
    if (keyPressed === DOWN && !goingUp) {
        dx = 0;
        dy = 1;
    }
}

document.addEventListener('keydown', handleKeyPress);

startBtn.addEventListener('click', () => {
    overlay.classList.add('hidden');
    initGame();
    gameRunning = true;
    gameSpeed = 120;
    main();
});
