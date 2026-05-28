/* ============================================
   JAVASCRIPT — GAMEDEV STUDIO
   ============================================ */

// ========== GLOBALS ==========
let currentGame = null;
let gameIntervals = [];
let animationFrames = [];

// ========== NAVIGATION ==========
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// Header scroll effect
window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    // Active nav link
    const sections = document.querySelectorAll('section[id]');
    sections.forEach(section => {
        const top = section.offsetTop - 100;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        if (window.scrollY >= top && window.scrollY < top + height) {
            document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
            const activeLink = document.querySelector(`.nav-links a[href="#${id}"]`);
            if (activeLink) activeLink.classList.add('active');
        }
    });
});

// ========== PARTICLES ==========
function createParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 10 + 5) + 's';
        particle.style.animationDelay = Math.random() * 5 + 's';
        particle.style.width = (Math.random() * 4 + 2) + 'px';
        particle.style.height = particle.style.width;
        container.appendChild(particle);
    }
}
createParticles();

// ========== COUNTER ANIMATION ==========
function animateCounters() {
    document.querySelectorAll('.stat-number').forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                counter.textContent = target;
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(current);
            }
        }, 16);
    });
}

// Intersection Observer for stats
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.stats');
if (statsSection) statsObserver.observe(statsSection);

// ========== FADE IN ANIMATION ==========
const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.game-card, .about-card').forEach(el => {
    el.classList.add('fade-in');
    fadeObserver.observe(el);
});

// ========== FILTER BUTTONS ==========
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        document.querySelectorAll('.game-card').forEach(card => {
            if (filter === 'all' || card.getAttribute('data-level') === filter) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// ========== GAME MODAL ==========
function openGame(gameName) {
    currentGame = gameName;
    const modal = document.getElementById('gameModal');
    const container = document.getElementById('gameContainer');
    const title = document.getElementById('modalTitle');
    const instructions = document.getElementById('gameInstructions');
    const scoreDisplay = document.getElementById('gameScore');

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Clear previous game
    container.innerHTML = '';
    clearAllGameLoops();

    // Load the selected game
    switch (gameName) {
        case 'tictactoe':
            title.textContent = '🎯 Jogo da Velha';
            instructions.textContent = 'Clique nas células para jogar. Você é o X!';
            scoreDisplay.textContent = '';
            initTicTacToe(container);
            break;
        case 'memory':
            title.textContent = '🧠 Jogo da Memória';
            instructions.textContent = 'Clique nas cartas para virar e encontre os pares!';
            scoreDisplay.textContent = '';
            initMemory(container);
            break;
        case 'snake':
            title.textContent = '🐍 Snake Game';
            instructions.textContent = 'Use as setas do teclado ou os botões abaixo para mover.';
            scoreDisplay.textContent = 'Pontos: 0';
            initSnake(container);
            break;
        case 'pong':
            title.textContent = '🏓 Pong';
            instructions.textContent = 'Mova o mouse ou toque para controlar sua raquete.';
            scoreDisplay.textContent = '';
            initPong(container);
            break;
        case 'spaceinvaders':
            title.textContent = '👾 Space Invaders';
            instructions.textContent = '← → para mover, ESPAÇO para atirar. Botões no celular.';
            scoreDisplay.textContent = 'Pontos: 0';
            initSpaceInvaders(container);
            break;
        case 'flappybird':
            title.textContent = '🐦 Flappy Bird';
            instructions.textContent = 'Clique ou pressione ESPAÇO para voar!';
            scoreDisplay.textContent = 'Pontos: 0';
            initFlappyBird(container);
            break;
    }
}

function closeGame() {
    const modal = document.getElementById('gameModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    clearAllGameLoops();
    currentGame = null;
}

document.getElementById('modalOverlay').addEventListener('click', closeGame);

function clearAllGameLoops() {
    gameIntervals.forEach(id => clearInterval(id));
    animationFrames.forEach(id => cancelAnimationFrame(id));
    gameIntervals = [];
    animationFrames = [];
}

function restartCurrentGame() {
    if (currentGame) {
        openGame(currentGame);
    }
}

function updateScore(score) {
    document.getElementById('gameScore').textContent = 'Pontos: ' + score;
}

// ========== GAME 1: TIC TAC TOE ==========
function initTicTacToe(container) {
    let board = Array(9).fill('');
    let currentPlayer = 'X';
    let gameOver = false;

    const statusEl = document.createElement('div');
    statusEl.className = 'ttt-status';
    statusEl.textContent = 'Sua vez! (X)';

    const boardEl = document.createElement('div');
    boardEl.className = 'ttt-board';

    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('button');
        cell.className = 'ttt-cell';
        cell.setAttribute('data-index', i);
        cell.addEventListener('click', () => makeMove(i));
        boardEl.appendChild(cell);
    }

    const restartBtn = document.createElement('button');
    restartBtn.className = 'btn btn-restart';
    restartBtn.textContent = '🔄 Reiniciar';
    restartBtn.addEventListener('click', () => initTicTacToe(container));

    container.appendChild(statusEl);
    container.appendChild(boardEl);
    container.appendChild(restartBtn);

    function makeMove(index) {
        if (board[index] || gameOver) return;
        board[index] = currentPlayer;

        const cell = boardEl.children[index];
        cell.textContent = currentPlayer;
        cell.classList.add(currentPlayer.toLowerCase());

        const winner = checkWinner();
        if (winner) {
            statusEl.textContent = winner === 'X' ? '🎉 Você venceu!' : '😔 IA venceu!';
            gameOver = true;
            return;
        }

        if (board.every(c => c)) {
            statusEl.textContent = '🤝 Empate!';
            gameOver = true;
            return;
        }

        currentPlayer = 'O';
        statusEl.textContent = 'Vez da IA...';

        setTimeout(() => {
            aiMove();
            if (checkWinner()) {
                statusEl.textContent = '😔 IA venceu!';
                gameOver = true;
                return;
            }
            if (board.every(c => c)) {
                statusEl.textContent = '🤝 Empate!';
                gameOver = true;
                return;
            }
            currentPlayer = 'X';
            statusEl.textContent = 'Sua vez! (X)';
        }, 400);
    }

    function aiMove() {
        // Simple AI: try to win, then block, then center, then random
        const winMove = findBestMove('O');
        if (winMove !== -1) { board[winMove] = 'O'; updateBoard(); return; }

        const blockMove = findBestMove('X');
        if (blockMove !== -1) { board[blockMove] = 'O'; updateBoard(); return; }

        if (!board[4]) { board[4] = 'O'; updateBoard(); return; }

        const corners = [0, 2, 6, 8].filter(i => !board[i]);
        if (corners.length) {
            board[corners[Math.floor(Math.random() * corners.length)]] = 'O';
            updateBoard();
            return;
        }

        const empty = board.map((v, i) => v === '' ? i : -1).filter(i => i !== -1);
        if (empty.length) {
            board[empty[Math.floor(Math.random() * empty.length)]] = 'O';
            updateBoard();
        }
    }

    function findBestMove(player) {
        const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (const [a, b, c] of wins) {
            const line = [board[a], board[b], board[c]];
            if (line.filter(v => v === player).length === 2 && line.includes('')) {
                return [a, b, c][line.indexOf('')];
            }
        }
        return -1;
    }

    function updateBoard() {
        for (let i = 0; i < 9; i++) {
            boardEl.children[i].textContent = board[i];
            if (board[i]) boardEl.children[i].classList.add(board[i].toLowerCase());
        }
    }

    function checkWinner() {
        const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (const [a, b, c] of wins) {
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        return null;
    }
}

// ========== GAME 2: MEMORY ==========
function initMemory(container) {
    const emojis = ['🎮', '🕹️', '🎲', '🏆', '⭐', '🚀', '💎', '🔥'];
    let cards = [...emojis, ...emojis];
    let flipped = [];
    let matched = 0;
    let moves = 0;
    let canFlip = true;

    // Shuffle
    cards.sort(() => Math.random() - 0.5);

    const statsEl = document.createElement('div');
    statsEl.className = 'memory-stats';
    statsEl.innerHTML = '<span>Jogadas: <b id="memMoves">0</b></span> <span>Pares: <b id="memPairs">0</b>/8</span>';

    const boardEl = document.createElement('div');
    boardEl.className = 'memory-board';

    cards.forEach((emoji, i) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.setAttribute('data-index', i);
        card.setAttribute('data-emoji', emoji);
        card.textContent = '❓';
        card.addEventListener('click', () => flipCard(card));
        boardEl.appendChild(card);
    });

    const restartBtn = document.createElement('button');
    restartBtn.className = 'btn btn-restart';
    restartBtn.textContent = '🔄 Reiniciar';
    restartBtn.addEventListener('click', () => initMemory(container));

    container.appendChild(statsEl);
    container.appendChild(boardEl);
    container.appendChild(restartBtn);

    function flipCard(card) {
        if (!canFlip || card.classList.contains('flipped') || card.classList.contains('matched')) return;

        card.classList.add('flipped');
        card.textContent = card.getAttribute('data-emoji');
        flipped.push(card);

        if (flipped.length === 2) {
            moves++;
            document.getElementById('memMoves').textContent = moves;
            canFlip = false;

            if (flipped[0].getAttribute('data-emoji') === flipped[1].getAttribute('data-emoji')) {
                flipped.forEach(c => c.classList.add('matched'));
                matched++;
                document.getElementById('memPairs').textContent = matched;
                flipped = [];
                canFlip = true;

                if (matched === 8) {
                    setTimeout(() => {
                        statsEl.innerHTML = `<div class="game-message win"><h3>🎉 Parabéns!</h3><p>Você encontrou todos os pares em ${moves} jogadas!</p></div>`;
                    }, 500);
                }
            } else {
                setTimeout(() => {
                    flipped.forEach(c => {
                        c.classList.remove('flipped');
                        c.textContent = '❓';
                    });
                    flipped = [];
                    canFlip = true;
                }, 800);
            }
        }
    }
}

// ========== GAME 3: SNAKE ==========
function initSnake(container) {
    const isMobile = window.innerWidth <= 768;
    const canvasSize = isMobile ? 300 : 400;
    const gridSize = 20;
    const tileCount = canvasSize / gridSize;

    const canvas = document.createElement('canvas');
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    let snake = [{ x: 10, y: 10 }];
    let food = { x: 15, y: 15 };
    let dx = 1, dy = 0;
    let score = 0;
    let gameRunning = true;

    updateScore(score);

    function placeFood() {
        food.x = Math.floor(Math.random() * tileCount);
        food.y = Math.floor(Math.random() * tileCount);
    }

    function draw() {
        // Background
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, canvasSize, canvasSize);

        // Grid (subtle)
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.03)';
        for (let i = 0; i < tileCount; i++) {
            ctx.beginPath();
            ctx.moveTo(i * gridSize, 0);
            ctx.lineTo(i * gridSize, canvasSize);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * gridSize);
            ctx.lineTo(canvasSize, i * gridSize);
            ctx.stroke();
        }

        // Snake
        snake.forEach((segment, i) => {
            const alpha = 1 - (i / snake.length) * 0.5;
            ctx.fillStyle = i === 0
                ? '#00f0ff'
                : `rgba(0, 240, 255, ${alpha})`;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = i === 0 ? 10 : 5;
            ctx.beginPath();
            ctx.roundRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2, 4);
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // Food
        ctx.fillStyle = '#ff006e';
        ctx.shadowColor = '#ff006e';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    function update() {
        if (!gameRunning) return;

        const head = { x: snake[0].x + dx, y: snake[0].y + dy };

        // Wall collision
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            gameOverSnake();
            return;
        }

        // Self collision
        if (snake.some(s => s.x === head.x && s.y === head.y)) {
            gameOverSnake();
            return;
        }

        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            score += 10;
            updateScore(score);
            placeFood();
        } else {
            snake.pop();
        }

        draw();
    }

    function gameOverSnake() {
        gameRunning = false;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvasSize, canvasSize);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 24px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', canvasSize / 2, canvasSize / 2 - 15);
        ctx.fillStyle = '#e0e0ff';
        ctx.font = '16px Rajdhani';
        ctx.fillText(`Pontuação: ${score}`, canvasSize / 2, canvasSize / 2 + 15);
    }

    function changeDirection(newDx, newDy) {
        if (newDx === -dx && newDy === -dy) return; // No reverse
        dx = newDx;
        dy = newDy;
    }

    // Keyboard
    const snakeKeyHandler = (e) => {
        switch (e.key) {
            case 'ArrowUp': case 'w': changeDirection(0, -1); e.preventDefault(); break;
            case 'ArrowDown': case 's': changeDirection(0, 1); e.preventDefault(); break;
            case 'ArrowLeft': case 'a': changeDirection(-1, 0); e.preventDefault(); break;
            case 'ArrowRight': case 'd': changeDirection(1, 0); e.preventDefault(); break;
        }
    };
    document.addEventListener('keydown', snakeKeyHandler);

    // Mobile controls
    const mobileControls = document.createElement('div');
    mobileControls.className = 'mobile-controls';
    mobileControls.innerHTML = `
        <div class="ctrl-row">
            <button class="ctrl-btn" data-dir="up">▲</button>
        </div>
        <div class="ctrl-row">
            <button class="ctrl-btn" data-dir="left">◄</button>
            <button class="ctrl-btn" data-dir="down">▼</button>
            <button class="ctrl-btn" data-dir="right">►</button>
        </div>
    `;
    container.appendChild(mobileControls);

    mobileControls.querySelectorAll('.ctrl-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const dir = btn.getAttribute('data-dir');
            switch (dir) {
                case 'up': changeDirection(0, -1); break;
                case 'down': changeDirection(0, 1); break;
                case 'left': changeDirection(-1, 0); break;
                case 'right': changeDirection(1, 0); break;
            }
        });
    });

    // Touch swipe
    let touchStartX = 0, touchStartY = 0;
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });
    canvas.addEventListener('touchend', (e) => {
        const diffX = e.changedTouches[0].clientX - touchStartX;
        const diffY = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(diffX) > Math.abs(diffY)) {
            changeDirection(diffX > 0 ? 1 : -1, 0);
        } else {
            changeDirection(0, diffY > 0 ? 1 : -1);
        }
    });

    // Game loop
    const interval = setInterval(update, 120);
    gameIntervals.push(interval);

    // Cleanup on close
    const observer = new MutationObserver(() => {
        if (!document.getElementById('gameModal').classList.contains('active')) {
            document.removeEventListener('keydown', snakeKeyHandler);
            observer.disconnect();
        }
    });
    observer.observe(document.getElementById('gameModal'), { attributes: true });

    draw();
}

// ========== GAME 4: PONG ==========
function initPong(container) {
    const isMobile = window.innerWidth <= 768;
    const canvasW = isMobile ? 340 : 500;
    const canvasH = isMobile ? 260 : 350;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    const paddleW = 12, paddleH = 70;
    let playerY = canvasH / 2 - paddleH / 2;
    let aiY = canvasH / 2 - paddleH / 2;
    let ballX = canvasW / 2, ballY = canvasH / 2;
    let ballDX = 4, ballDY = 3;
    const ballSize = 10;
    let playerScore = 0, aiScore = 0;

    const scoreEl = document.getElementById('gameScore');

    function draw() {
        // Background
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, canvasW, canvasH);

        // Center line
        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
        ctx.beginPath();
        ctx.moveTo(canvasW / 2, 0);
        ctx.lineTo(canvasW / 2, canvasH);
        ctx.stroke();
        ctx.setLineDash([]);

        // Player paddle
        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(10, playerY, paddleW, paddleH, 6);
        ctx.fill();

        // AI paddle
        ctx.fillStyle = '#ff006e';
        ctx.shadowColor = '#ff006e';
        ctx.beginPath();
        ctx.roundRect(canvasW - 10 - paddleW, aiY, paddleW, paddleH, 6);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Ball
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(ballX, ballY, ballSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Score
        ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
        ctx.font = 'bold 40px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText(playerScore, canvasW / 4, 50);
        ctx.fillStyle = 'rgba(255, 0, 110, 0.3)';
        ctx.fillText(aiScore, 3 * canvasW / 4, 50);

        scoreEl.textContent = `${playerScore} × ${aiScore}`;
    }

    function update() {
        // Ball movement
        ballX += ballDX;
        ballY += ballDY;

        // Top/bottom bounce
        if (ballY - ballSize / 2 <= 0 || ballY + ballSize / 2 >= canvasH) {
            ballDY *= -1;
        }

        // Player paddle collision
        if (ballX - ballSize / 2 <= 10 + paddleW &&
            ballY >= playerY && ballY <= playerY + paddleH &&
            ballDX < 0) {
            ballDX *= -1.05;
            ballDY += (Math.random() - 0.5) * 2;
        }

        // AI paddle collision
        if (ballX + ballSize / 2 >= canvasW - 10 - paddleW &&
            ballY >= aiY && ballY <= aiY + paddleH &&
            ballDX > 0) {
            ballDX *= -1.05;
            ballDY += (Math.random() - 0.5) * 2;
        }

        // Scoring
        if (ballX < 0) {
            aiScore++;
            resetBall();
        }
        if (ballX > canvasW) {
            playerScore++;
            resetBall();
        }

        // AI movement
        const aiCenter = aiY + paddleH / 2;
        const aiSpeed = 3.5;
        if (aiCenter < ballY - 10) aiY += aiSpeed;
        if (aiCenter > ballY + 10) aiY -= aiSpeed;

        // Clamp
        aiY = Math.max(0, Math.min(canvasH - paddleH, aiY));
        playerY = Math.max(0, Math.min(canvasH - paddleH, playerY));

        // Speed cap
        ballDX = Math.max(-10, Math.min(10, ballDX));
        ballDY = Math.max(-8, Math.min(8, ballDY));

        draw();
    }

    function resetBall() {
        ballX = canvasW / 2;
        ballY = canvasH / 2;
        ballDX = (Math.random() > 0.5 ? 4 : -4);
        ballDY = (Math.random() - 0.5) * 6;

        if (playerScore >= 7 || aiScore >= 7) {
            const winner = playerScore >= 7;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, canvasW, canvasH);
            ctx.fillStyle = winner ? '#22c55e' : '#ef4444';
            ctx.font = 'bold 24px Orbitron';
            ctx.textAlign = 'center';
            ctx.fillText(winner ? '🎉 Você Venceu!' : '😔 IA Venceu!', canvasW / 2, canvasH / 2 - 10);
            ctx.fillStyle = '#e0e0ff';
            ctx.font = '14px Rajdhani';
            ctx.fillText('Clique em Reiniciar para jogar novamente', canvasW / 2, canvasH / 2 + 20);
        }
    }

    // Mouse control
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleY = canvasH / rect.height;
        playerY = (e.clientY - rect.top) * scaleY - paddleH / 2;
    });

    // Touch control
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const scaleY = canvasH / rect.height;
        playerY = (e.touches[0].clientY - rect.top) * scaleY - paddleH / 2;
    }, { passive: false });

    const interval = setInterval(update, 1000 / 60);
    gameIntervals.push(interval);
    draw();
}

// ========== GAME 5: SPACE INVADERS ==========
function initSpaceInvaders(container) {
    const isMobile = window.innerWidth <= 768;
    const canvasW = isMobile ? 320 : 480;
    const canvasH = isMobile ? 400 : 500;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    const playerW = 40, playerH = 20;
    let playerX = canvasW / 2 - playerW / 2;
    let playerY = canvasH - 40;
    let playerSpeed = 5;
    let bullets = [];
    let enemies = [];
    let enemyBullets = [];
    let score = 0;
    let gameRunning = true;
    let keys = {};
    let enemyDir = 1;
    let enemySpeed = 1;
    let enemyDropTimer = 0;

    updateScore(0);

    // Create enemies
    const cols = isMobile ? 6 : 8;
    const rows = 4;
    const enemyW = 30, enemyH = 20;
    const enemySpacing = 10;
    const startX = (canvasW - cols * (enemyW + enemySpacing)) / 2;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            enemies.push({
                x: startX + c * (enemyW + enemySpacing),
                y: 40 + r * (enemyH + enemySpacing),
                w: enemyW,
                h: enemyH,
                alive: true
            });
        }
    }

    function draw() {
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, canvasW, canvasH);

        // Stars
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 30; i++) {
            const sx = (i * 137 + Date.now() * 0.01) % canvasW;
            const sy = (i * 251) % canvasH;
            ctx.fillRect(sx, sy, 1, 1);
        }

        // Player
        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(playerX + playerW / 2, playerY);
        ctx.lineTo(playerX, playerY + playerH);
        ctx.lineTo(playerX + playerW, playerY + playerH);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Bullets
        ctx.fillStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 8;
        bullets.forEach(b => {
            ctx.fillRect(b.x - 2, b.y, 4, 10);
        });
        ctx.shadowBlur = 0;

        // Enemy bullets
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 8;
        enemyBullets.forEach(b => {
            ctx.fillRect(b.x - 2, b.y, 4, 10);
        });
        ctx.shadowBlur = 0;

        // Enemies
        enemies.forEach(e => {
            if (!e.alive) return;
            ctx.fillStyle = '#8b5cf6';
            ctx.shadowColor = '#8b5cf6';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.roundRect(e.x, e.y, e.w, e.h, 4);
            ctx.fill();

            // Eyes
            ctx.fillStyle = '#fff';
            ctx.fillRect(e.x + 6, e.y + 6, 5, 5);
            ctx.fillRect(e.x + e.w - 11, e.y + 6, 5, 5);
            ctx.shadowBlur = 0;
        });

        updateScore(score);
    }

    function update() {
        if (!gameRunning) return;

        // Player movement
        if (keys['ArrowLeft'] || keys['a']) playerX -= playerSpeed;
        if (keys['ArrowRight'] || keys['d']) playerX += playerSpeed;
        playerX = Math.max(0, Math.min(canvasW - playerW, playerX));

        // Bullets
        bullets.forEach(b => b.y -= 7);
        bullets = bullets.filter(b => b.y > -10);

        enemyBullets.forEach(b => b.y += 4);
        enemyBullets = enemyBullets.filter(b => b.y < canvasH + 10);

        // Enemy movement
        enemyDropTimer++;
        if (enemyDropTimer % 60 === 0) {
            let hitEdge = false;
            enemies.forEach(e => {
                if (!e.alive) return;
                e.x += enemyDir * enemySpeed * 15;
                if (e.x + e.w > canvasW - 10 || e.x < 10) hitEdge = true;
            });
            if (hitEdge) {
                enemyDir *= -1;
                enemies.forEach(e => {
                    if (e.alive) e.y += 15;
                });
            }
        }

        // Enemy shooting
        if (Math.random() < 0.02) {
            const aliveEnemies = enemies.filter(e => e.alive);
            if (aliveEnemies.length > 0) {
                const shooter = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
                enemyBullets.push({ x: shooter.x + shooter.w / 2, y: shooter.y + shooter.h });
            }
        }

        // Bullet-enemy collision
        bullets.forEach(b => {
            enemies.forEach(e => {
                if (!e.alive) return;
                if (b.x > e.x && b.x < e.x + e.w && b.y > e.y && b.y < e.y + e.h) {
                    e.alive = false;
                    b.y = -100;
                    score += 10;
                    updateScore(score);
                }
            });
        });

        // Enemy bullet - player collision
        enemyBullets.forEach(b => {
            if (b.x > playerX && b.x < playerX + playerW &&
                b.y > playerY && b.y < playerY + playerH) {
                gameOverSI();
            }
        });

        // Enemy reached bottom
        enemies.forEach(e => {
            if (e.alive && e.y + e.h >= playerY) {
                gameOverSI();
            }
        });

        // Win condition
        if (enemies.every(e => !e.alive)) {
            gameWinSI();
        }

        draw();
    }

    function gameOverSI() {
        gameRunning = false;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvasW, canvasH);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 22px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', canvasW / 2, canvasH / 2 - 15);
        ctx.fillStyle = '#e0e0ff';
        ctx.font = '14px Rajdhani';
        ctx.fillText(`Pontuação: ${score}`, canvasW / 2, canvasH / 2 + 15);
    }

    function gameWinSI() {
        gameRunning = false;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvasW, canvasH);
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 22px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 Você Venceu!', canvasW / 2, canvasH / 2 - 15);
        ctx.fillStyle = '#e0e0ff';
        ctx.font = '14px Rajdhani';
        ctx.fillText(`Pontuação: ${score}`, canvasW / 2, canvasH / 2 + 15);
    }

    // Keyboard
    function siKeyDown(e) {
        keys[e.key] = true;
        if (e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            bullets.push({ x: playerX + playerW / 2, y: playerY });
        }
    }
    function siKeyUp(e) {
        keys[e.key] = false;
    }
    document.addEventListener('keydown', siKeyDown);
    document.addEventListener('keyup', siKeyUp);

    // Mobile controls
    const mobileControls = document.createElement('div');
    mobileControls.className = 'mobile-controls';
    mobileControls.innerHTML = `
        <div class="ctrl-row">
            <button class="ctrl-btn" data-action="left">◄</button>
            <button class="ctrl-btn" data-action="shoot" style="width:80px;background:rgba(255,0,110,0.2);border-color:var(--secondary);color:var(--secondary);">🔥</button>
            <button class="ctrl-btn" data-action="right">►</button>
        </div>
    `;
    container.appendChild(mobileControls);

    mobileControls.querySelectorAll('.ctrl-btn').forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const action = btn.getAttribute('data-action');
            if (action === 'left') keys['ArrowLeft'] = true;
            if (action === 'right') keys['ArrowRight'] = true;
            if (action === 'shoot') bullets.push({ x: playerX + playerW / 2, y: playerY });
        });
        btn.addEventListener('touchend', (e) => {
            const action = btn.getAttribute('data-action');
            if (action === 'left') keys['ArrowLeft'] = false;
            if (action === 'right') keys['ArrowRight'] = false;
        });
    });

    const interval = setInterval(update, 1000 / 60);
    gameIntervals.push(interval);

    // Cleanup
    const observer = new MutationObserver(() => {
        if (!document.getElementById('gameModal').classList.contains('active')) {
            document.removeEventListener('keydown', siKeyDown);
            document.removeEventListener('keyup', siKeyUp);
            observer.disconnect();
        }
    });
    observer.observe(document.getElementById('gameModal'), { attributes: true });

    draw();
}

// ========== GAME 6: FLAPPY BIRD ==========
function initFlappyBird(container) {
    const isMobile = window.innerWidth <= 768;
    const canvasW = isMobile ? 300 : 400;
    const canvasH = isMobile ? 400 : 500;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    const gravity = 0.4;
    const jumpForce = -7;
    const pipeWidth = 50;
    const pipeGap = isMobile ? 130 : 150;
    const pipeSpeed = 2.5;

    let bird = { x: 80, y: canvasH / 2, vy: 0, size: 18 };
    let pipes = [];
    let score = 0;
    let gameRunning = true;
    let gameStarted = false;
    let frameCount = 0;

    updateScore(0);

    function addPipe() {
        const minTop = 50;
        const maxTop = canvasH - pipeGap - 50;
        const topHeight = Math.random() * (maxTop - minTop) + minTop;
        pipes.push({
            x: canvasW,
            topHeight: topHeight,
            bottomY: topHeight + pipeGap,
            scored: false
        });
    }

    function draw() {
        // Sky gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, canvasH);
        gradient.addColorStop(0, '#0a0a2e');
        gradient.addColorStop(1, '#1a1a4e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvasW, canvasH);

        // Stars
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for (let i = 0; i < 20; i++) {
            const sx = (i * 173 + frameCount * 0.1) % canvasW;
            const sy = (i * 251) % (canvasH * 0.6);
            ctx.fillRect(sx, sy, 1.5, 1.5);
        }

        // Pipes
        pipes.forEach(pipe => {
            // Top pipe
            ctx.fillStyle = '#22c55e';
            ctx.shadowColor = '#22c55e';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.roundRect(pipe.x, 0, pipeWidth, pipe.topHeight, [0, 0, 8, 8]);
            ctx.fill();

            // Bottom pipe
            ctx.beginPath();
            ctx.roundRect(pipe.x, pipe.bottomY, pipeWidth, canvasH - pipe.bottomY, [8, 8, 0, 0]);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Pipe highlights
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.fillRect(pipe.x + 5, 0, 8, pipe.topHeight);
            ctx.fillRect(pipe.x + 5, pipe.bottomY, 8, canvasH - pipe.bottomY);
        });

        // Bird
        ctx.fillStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Bird eye
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(bird.x + 6, bird.y - 4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(bird.x + 7, bird.y - 4, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Bird beak
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(bird.x + bird.size, bird.y);
        ctx.lineTo(bird.x + bird.size + 10, bird.y + 3);
        ctx.lineTo(bird.x + bird.size, bird.y + 6);
        ctx.closePath();
        ctx.fill();

        // Ground
        ctx.fillStyle = '#1a3a1a';
        ctx.fillRect(0, canvasH - 20, canvasW, 20);

        // Score on canvas
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText(score, canvasW / 2, 40);

        updateScore(score);
    }

    function update() {
        if (!gameRunning) return;
        frameCount++;

        if (!gameStarted) {
            // Idle animation
            bird.y = canvasH / 2 + Math.sin(frameCount * 0.05) * 15;
            draw();
            return;
        }

        // Bird physics
        bird.vy += gravity;
        bird.y += bird.vy;

        // Pipe spawning
        if (frameCount % 90 === 0) {
            addPipe();
        }

        // Pipe movement
        pipes.forEach(pipe => {
            pipe.x -= pipeSpeed;

            // Scoring
            if (!pipe.scored && pipe.x + pipeWidth < bird.x) {
                pipe.scored = true;
                score++;
                updateScore(score);
            }
        });

        // Remove off-screen pipes
        pipes = pipes.filter(p => p.x + pipeWidth > -10);

        // Collision detection
        // Ground/ceiling
        if (bird.y + bird.size > canvasH - 20 || bird.y - bird.size < 0) {
            gameOverFB();
            return;
        }

        // Pipes
        for (const pipe of pipes) {
            if (bird.x + bird.size > pipe.x && bird.x - bird.size < pipe.x + pipeWidth) {
                if (bird.y - bird.size < pipe.topHeight || bird.y + bird.size > pipe.bottomY) {
                    gameOverFB();
                    return;
                }
            }
        }

        draw();
    }

    function jump() {
        if (!gameRunning) return;
        if (!gameStarted) gameStarted = true;
        bird.vy = jumpForce;
    }

    function gameOverFB() {
        gameRunning = false;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, canvasW, canvasH);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 22px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', canvasW / 2, canvasH / 2 - 20);
        ctx.fillStyle = '#e0e0ff';
        ctx.font = '14px Rajdhani';
        ctx.fillText(`Pontuação: ${score}`, canvasW / 2, canvasH / 2 + 10);
        ctx.fillText('Clique em Reiniciar para jogar novamente', canvasW / 2, canvasH / 2 + 35);
    }

    // Event listeners
    function fbClick(e) {
        e.preventDefault();
        jump();
    }

    function fbKey(e) {
        if (e.code === 'Space') {
            e.preventDefault();
            jump();
        }
    }

    canvas.addEventListener('click', fbClick);
    canvas.addEventListener('touchstart', fbClick, { passive: false });
    document.addEventListener('keydown', fbKey);

    const interval = setInterval(update, 1000 / 60);
    gameIntervals.push(interval);

    // Cleanup
    const observer = new MutationObserver(() => {
        if (!document.getElementById('gameModal').classList.contains('active')) {
            canvas.removeEventListener('click', fbClick);
            canvas.removeEventListener('touchstart', fbClick);
            document.removeEventListener('keydown', fbKey);
            observer.disconnect();
        }
    });
    observer.observe(document.getElementById('gameModal'), { attributes: true });

    draw();
}

// ========== SMOOTH SCROLL FOR NAV LINKS ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ========== CANVAS ROUNDRECT POLYFILL ==========
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
        let r;
        if (typeof radii === 'number') {
            r = [radii, radii, radii, radii];
        } else if (Array.isArray(radii)) {
            r = radii.length === 4 ? radii : [radii[0] || 0, radii[1] || 0, radii[2] || 0, radii[3] || 0];
        } else {
            r = [0, 0, 0, 0];
        }
        this.moveTo(x + r[0], y);
        this.lineTo(x + w - r[1], y);
        this.quadraticCurveTo(x + w, y, x + w, y + r[1]);
        this.lineTo(x + w, y + h - r[2]);
        this.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h);
        this.lineTo(x + r[3], y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r[3]);
        this.lineTo(x, y + r[0]);
        this.quadraticCurveTo(x, y, x + r[0], y);
        this.closePath();
        return this;
    };
}

console.log('🎮 GameDev Studio carregado com sucesso!');
