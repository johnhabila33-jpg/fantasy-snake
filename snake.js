const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const scoreDisplay = document.getElementById("score");

const cellSize = 20;

let snake = [];
let food = {};
let direction = { x: cellSize, y: 0 };
let nextDirection = { x: cellSize, y: 0 };

let score = 0;
let gameLoop = null;
let running = false;

// Reset the game
function resetGame() {
    snake = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 }
    ];

    direction = { x: cellSize, y: 0 };
    nextDirection = { ...direction };

    score = 0;
    scoreDisplay.textContent = score;

    createFood();
    drawGame();
}

// Create food at a random position
function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * (canvas.width / cellSize)) * cellSize,
            y: Math.floor(Math.random() * (canvas.height / cellSize)) * cellSize
        };
    } while (
        snake.some(segment => segment.x === food.x && segment.y === food.y)
    );
}

// Draw the board, food and snake
function drawGame() {
    ctx.fillStyle = "#080e0b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = "#14221a";
    ctx.lineWidth = 0.5;

    for (let i = 0; i <= canvas.width; i += cellSize) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    // Draw food
    ctx.shadowColor = "#ff3155";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "#ff3155";

    ctx.beginPath();
    ctx.arc(
        food.x + cellSize / 2,
        food.y + cellSize / 2,
        cellSize / 2 - 3,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Draw snake
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? "#1818d4" : "#3714ff";
        ctx.shadowColor = "#0b19b6";
        ctx.shadowBlur = index === 0 ? 16 : 8;

        ctx.fillRect(
            segment.x + 2,
            segment.y + 2,
            cellSize - 4,
            cellSize - 4
        );
    });

    ctx.shadowBlur = 0;
}

// Update snake movement
function updateGame() {
    direction = { ...nextDirection };

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Check wall collision
    if (
        head.x < 0 ||
        head.x >= canvas.width ||
        head.y < 0 ||
        head.y >= canvas.height
    ) {
        endGame();
        return;
    }

    // Check whether food was eaten
    const ateFood = head.x === food.x && head.y === food.y;

    // Allow moving into the tail's old position if it will move away
    const bodyToCheck = ateFood ? snake : snake.slice(0, -1);

    const hitSelf = bodyToCheck.some(segment =>
        segment.x === head.x && segment.y === head.y
    );

    if (hitSelf) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (ateFood) {
        score += 10;
        scoreDisplay.textContent = score;
        createFood();
    } else {
        snake.pop();
    }

    drawGame();
}

// Start or restart
function startGame() {
    if (gameLoop !== null) {
        clearInterval(gameLoop);
    }

    resetGame();
    running = true;

    startBtn.textContent = "RESTART GAME";

    gameLoop = setInterval(updateGame, 120);
}

// Stop the game
function endGame() {
    clearInterval(gameLoop);
    gameLoop = null;
    running = false;

    drawGame();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);

    startBtn.textContent = "PLAY AGAIN";
}

// Keyboard controls
document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    const controls = {
        arrowup: { x: 0, y: -cellSize },
        w: { x: 0, y: -cellSize },

        arrowdown: { x: 0, y: cellSize },
        s: { x: 0, y: cellSize },

        arrowleft: { x: -cellSize, y: 0 },
        a: { x: -cellSize, y: 0 },

        arrowright: { x: cellSize, y: 0 },
        d: { x: cellSize, y: 0 }
    };

    const newDirection = controls[key];

    if (!newDirection) return;

    if (key.startsWith("arrow")) {
        event.preventDefault();
    }

    if (!running) return;

    // Prevent an instant reverse turn
    if (
        newDirection.x === -direction.x &&
        newDirection.y === -direction.y
    ) {
        return;
    }

    nextDirection = newDirection;
});

// Connect the start button
startBtn.addEventListener("click", startGame);

// Draw the initial snake before the game starts
resetGame();