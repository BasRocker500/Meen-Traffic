const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const uiMainMenu = document.getElementById('main-menu');
const uiHud = document.getElementById('hud');
const uiBossScreen = document.getElementById('boss-screen');
const uiGameOverScreen = document.getElementById('game-over-screen');

const btnStart = document.getElementById('start-btn');
const btnRestart = document.getElementById('restart-btn');

const textDistance = document.getElementById('distance-display');
const textLevel = document.getElementById('level-display');
const textTarget = document.getElementById('target-display');
const textFinalLevel = document.getElementById('final-level');
const textFinalDistance = document.getElementById('final-distance');
const textGameOverReason = document.getElementById('game-over-reason');

const signCanvas = document.getElementById('signCanvas');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const quizFeedback = document.getElementById('quiz-feedback');

// State Enums
const STATE = {
    MENU: 0,
    PLAYING: 1,
    BOSS: 2,
    GAMEOVER: 3
};

// Game Configuration
const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const FLOOR_Y = 600;
let BASE_SPEED = 5;

// Game State
let currentState = STATE.MENU;
let distance = 0;
let level = 1;
let frames = 0;
let animationId;
let speedFactor = 1;

let bossTargetDistance = 100;
let currentQuestion = null;

// Audio Context (Optional - simple beeps)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type) {
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    if (type === 'jump') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
    } else if (type === 'correct') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.setValueAtTime(600, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    }
}

// Player Class (Traffic Cone)
class Player {
    constructor() {
        this.x = 40;
        this.w = 40;
        this.h = 60;
        this.y = FLOOR_Y - this.h;
        this.vy = 0;
        this.isJumping = false;
        this.isSliding = false;
        
        // Original height for restoring after sliding
        this.normalH = 60;
        this.slideH = 30;
    }

    jump() {
        if (!this.isJumping && currentState === STATE.PLAYING) {
            this.vy = JUMP_FORCE;
            this.isJumping = true;
            this.stopSlide();
            playSound('jump');
        }
    }

    slide() {
        if (!this.isJumping && currentState === STATE.PLAYING) {
            this.isSliding = true;
            this.h = this.slideH;
            this.y = FLOOR_Y - this.h;
        }
    }

    stopSlide() {
        if (this.isSliding) {
            this.isSliding = false;
            this.h = this.normalH;
            this.y = FLOOR_Y - this.h;
        }
    }

    update() {
        // Apply gravity
        this.vy += GRAVITY;
        this.y += this.vy;

        // Floor collision
        if (this.y > FLOOR_Y - this.h) {
            this.y = FLOOR_Y - this.h;
            this.vy = 0;
            this.isJumping = false;
        }
    }

    draw() {
        // Draw the cone
        ctx.fillStyle = '#ff6b22'; // Orange
        ctx.beginPath();
        if (this.isSliding) {
            // Skewed / flattened cone
            ctx.moveTo(this.x, this.y + this.h);
            ctx.lineTo(this.x + this.w, this.y + this.h);
            ctx.lineTo(this.x + this.w + 10, this.y); // pointy part tilted forward
        } else {
            // Standing cone
            ctx.moveTo(this.x, this.y + this.h);
            ctx.lineTo(this.x + this.w, this.y + this.h);
            ctx.lineTo(this.x + this.w/2, this.y); // top
        }
        ctx.closePath();
        ctx.fill();
        
        // Draw white stripes on cone
        ctx.fillStyle = 'white';
        ctx.beginPath();
        if (this.isSliding) {
            ctx.moveTo(this.x + 5, this.y + this.h - 10);
            ctx.lineTo(this.x + this.w, this.y + this.h - 10);
            ctx.lineTo(this.x + this.w + 4, this.y + this.h - 20);
            ctx.lineTo(this.x + 8, this.y + this.h - 20);
        } else {
            ctx.moveTo(this.x + 5, this.y + this.h - 15);
            ctx.lineTo(this.x + this.w - 5, this.y + this.h - 15);
            ctx.lineTo(this.x + this.w - 10, this.y + this.h - 30);
            ctx.lineTo(this.x + 10, this.y + this.h - 30);
        }
        ctx.closePath();
        ctx.fill();

        // Draw little legs (animating)
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.beginPath();
        let legOffset = Math.sin(frames * 0.3) * 10;
        if (this.isJumping || this.isSliding || currentState !== STATE.PLAYING) {
            legOffset = 0; // stop leg movement in the air/sliding/menu
            if(this.isJumping) {
                // legs tucked
                ctx.moveTo(this.x + 10, this.y + this.h); ctx.lineTo(this.x + 5, this.y + this.h + 5);
                ctx.moveTo(this.x + 30, this.y + this.h); ctx.lineTo(this.x + 35, this.y + this.h + 5);
                ctx.stroke();
                return;
            } else if (this.isSliding) {
                // legs dragging behind
                ctx.moveTo(this.x, this.y + this.h - 5); ctx.lineTo(this.x - 15, this.y + this.h);
                ctx.stroke();
                return;
            }
        }
        
        // Left leg
        ctx.moveTo(this.x + 15, this.y + this.h);
        ctx.lineTo(this.x + 15 + legOffset, this.y + this.h + 10);
        // Right leg
        ctx.moveTo(this.x + 25, this.y + this.h);
        ctx.lineTo(this.x + 25 - legOffset, this.y + this.h + 10);
        ctx.stroke();
    }
}

// Obstacle Class
class Obstacle {
    constructor() {
        this.x = canvas.width;
        // 0: low block (needs jump), 1: high sign (needs slide)
        this.type = Math.random() > 0.5 ? 0 : 1; 
        
        if (this.type === 0) {
            // Barricade
            this.w = 30;
            this.h = 40;
            this.y = FLOOR_Y - this.h;
        } else {
            // Hanging sign
            this.w = 50;
            this.h = 20;
            this.y = FLOOR_Y - 70; // high up
        }
    }

    update() {
        this.x -= BASE_SPEED * speedFactor;
    }

    draw() {
        if (this.type === 0) {
            // Draw Barricade (red and white)
            ctx.fillStyle = '#e74c3c';
            ctx.fillRect(this.x, this.y, this.w, this.h);
            ctx.fillStyle = 'white';
            ctx.fillRect(this.x, this.y + 10, this.w, 10);
            ctx.fillRect(this.x, this.y + 25, this.w, 10);
        } else {
            // Draw hanging hazard sign
            ctx.fillStyle = 'yellow';
            ctx.fillRect(this.x, this.y, this.w, this.h);
            ctx.strokeStyle = 'black';
            ctx.strokeRect(this.x, this.y, this.w, this.h);
            
            // Post
            ctx.fillStyle = '#555';
            ctx.fillRect(this.x + this.w/2 - 2, this.y + this.h, 4, FLOOR_Y - (this.y + this.h));
        }
    }
}

// Background lines (Road illusion)
const markers = [];
for (let i = 0; i < 10; i++) {
    markers.push({ x: i * 100, w: 40 });
}

function drawBackground() {
    // Sky
    ctx.fillStyle = currentState === STATE.BOSS ? '#111' : '#0f0f1b';
    ctx.fillRect(0, 0, canvas.width, canvas.height); // BG

    // Buildings silhouette (Parallax slow)
    ctx.fillStyle = '#1a1a2a';
    for(let i=0; i<5; i++) {
        let bX = ((i*250 - frames + canvas.width) % (canvas.width+250)) - 100;
        ctx.fillRect(bX, FLOOR_Y - 150 + (i%2)*30, 80 + i*10, 150);
    }

    // Floor
    ctx.fillStyle = '#34495e'; // Road color
    ctx.fillRect(0, FLOOR_Y, canvas.width, canvas.height - FLOOR_Y);
    
    // Road line markings
    ctx.fillStyle = 'white';
    markers.forEach(m => {
        if (currentState === STATE.PLAYING) m.x -= BASE_SPEED * speedFactor;
        if (m.x < -100) m.x = canvas.width;
        ctx.fillRect(m.x, FLOOR_Y + 40, m.w, 5);
    });
}

// Game Objects
let player;
let obstacles = [];

// Input Handling
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (currentState === STATE.MENU) startGame();
        else if (currentState === STATE.GAMEOVER) showMenu();
        else if (currentState === STATE.PLAYING) player.jump();
    } else if (e.code === 'ArrowDown') {
        if (currentState === STATE.PLAYING) player.slide();
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') {
        if (currentState === STATE.PLAYING && player) player.stopSlide();
    }
});


// Core Functions
let questionPool = [];

function initGame() {
    player = new Player();
    obstacles = [];
    distance = 0;
    level = 1;
    speedFactor = 1;
    frames = 0;
    bossTargetDistance = 150;
    
    // Shuffle the questions pool at start
    questionPool = [...trafficQuestions].sort(() => Math.random() - 0.5);
    
    updateHUD();
}

function startGame() {
    initGame();
    changeState(STATE.PLAYING);
}

function changeState(newState) {
    currentState = newState;
    
    // Hide all UI
    uiMainMenu.classList.remove('active');
    uiHud.classList.remove('active');
    uiBossScreen.classList.remove('active');
    uiGameOverScreen.classList.remove('active');

    if (newState === STATE.MENU) {
        uiMainMenu.classList.add('active');
    } else if (newState === STATE.PLAYING) {
        uiHud.classList.add('active');
    } else if (newState === STATE.BOSS) {
        uiBossScreen.classList.add('active');
        setupBossQuestion();
    } else if (newState === STATE.GAMEOVER) {
        uiGameOverScreen.classList.add('active');
        textFinalLevel.innerText = level;
        textFinalDistance.innerText = Math.floor(distance);
    }
}

function showMenu() {
    changeState(STATE.MENU);
}

function updateHUD() {
    textDistance.innerText = Math.floor(distance);
    textLevel.innerText = level;
    textTarget.innerText = bossTargetDistance;
}

function checkCollision(p, o) {
    return (
        p.x < o.x + o.w &&
        p.x + p.w > o.x &&
        p.y < o.y + o.h &&
        p.y + p.h > o.y
    );
}

function triggerGameOver(reason) {
    playSound('hit');
    
    // Reset colors for GAME OVER state
    const titleElement = document.getElementById('game-over-title');
    if (titleElement) {
        titleElement.innerText = "GAME OVER";
        titleElement.className = "danger-text";
        titleElement.style.color = "var(--danger)";
    }
    
    document.getElementById('game-over-reason').innerText = reason;
    document.getElementById('game-over-reason').style.color = "var(--text-muted)";
    
    changeState(STATE.GAMEOVER);
}

// Boss Phase logic
function setupBossQuestion() {
    quizFeedback.innerText = '';
    
    // Take exactly 1 question per level from the pool
    if(questionPool.length === 0) {
        // Fallback or restart pool if needed, though we only have 10 levels
        questionPool = [...trafficQuestions].sort(() => Math.random() - 0.5);
    }
    currentQuestion = questionPool.pop();
    
    questionText.innerText = currentQuestion.question;
    
    // Draw sign
    renderSignOnCanvas('signCanvas', currentQuestion);
    
    // Render options
    optionsContainer.innerHTML = '';
    currentQuestion.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => answerQuestion(index, btn);
        optionsContainer.appendChild(btn);
    });
}

function answerQuestion(selectedIndex, btnElement) {
    // Disable all buttons
    [...optionsContainer.children].forEach(b => b.disabled = true);
    
    if (selectedIndex === currentQuestion.answer) {
        btnElement.classList.add('correct');
        quizFeedback.className = 'feedback-text';
        quizFeedback.style.color = 'var(--success)';
        quizFeedback.innerText = "ถูกต้อง! ไปด่านต่อไปเลย!";
        playSound('correct');
        
        setTimeout(() => {
            if (level >= 10) {
                // WON THE GAME
                triggerGameWin();
            } else {
                // Level up -> resume game
                level++;
                speedFactor += 0.2; // faster
                distance++; // bump past the target slightly
                bossTargetDistance += 150 + (level * 50); // Next target further away
                
                player.x = 40; // Reset player position
                obstacles = []; // Clear obstacles just in case
                
                updateHUD();
                changeState(STATE.PLAYING);
            }
        }, 1500);

    } else {
        btnElement.classList.add('wrong');
        quizFeedback.className = 'feedback-text';
        quizFeedback.style.color = 'var(--danger)';
        quizFeedback.innerText = `ผิด! คำตอบที่ถูกคือ "${currentQuestion.options[currentQuestion.answer]}"`;
        
        setTimeout(() => {
            triggerGameOver("คุณตอบคำถามป้ายจราจรผิด!");
        }, 2000);
    }
}

function triggerGameWin() {
    playSound('correct');
    
    // Use game over screen format to show victory
    changeState(STATE.GAMEOVER);
    
    const titleElement = document.getElementById('game-over-title');
    if (titleElement) {
        titleElement.innerText = "YOU WIN!";
        titleElement.className = "success-text"; // Optional CSS class change
        titleElement.style.color = "var(--success)"; // Force inline color
    }
    
    document.getElementById('game-over-reason').innerText = "ยินดีด้วยคุณผ่านครบ 10 ด่านแล้ว!";
    document.getElementById('game-over-reason').style.color = "var(--success)";
}

// Main Game Loop
function loop() {
    // Update Logic
    if (currentState === STATE.PLAYING) {
        player.update();
        
        // Spawn obstacles
        if (frames % Math.floor(100 / speedFactor) === 0 && frames > 100) {
            obstacles.push(new Obstacle());
        }

        // Move and delete old obstacles
        for (let i = obstacles.length - 1; i >= 0; i--) {
            obstacles[i].update();
            
            // collision
            if (checkCollision(player, obstacles[i])) {
                triggerGameOver("คุณวิ่งชนอุปสรรค!");
            }

            if (obstacles[i].x + obstacles[i].w < 0) {
                obstacles.splice(i, 1);
            }
        }

        distance += (BASE_SPEED * speedFactor) / 60; // Approximate m/s
        updateHUD();

        if (distance >= bossTargetDistance) {
            changeState(STATE.BOSS);
        }
        
        frames++;
    } else {
        if(player) player.update(); // Let player finish jump in boss screen
    }

    // Render
    drawBackground();
    if(player) player.draw();
    obstacles.forEach(o => o.draw());

    requestAnimationFrame(loop);
}

// Init buttons and loop
btnStart.addEventListener('click', startGame);
btnRestart.addEventListener('click', showMenu);

// Mobile Controls
const btnJump = document.getElementById('btn-jump');
const btnSlide = document.getElementById('btn-slide');

if (btnJump) {
    const handleJump = (e) => {
        e.preventDefault();
        if (currentState === STATE.PLAYING) player.jump();
    };
    btnJump.addEventListener('mousedown', handleJump);
    btnJump.addEventListener('touchstart', handleJump, {passive: false});
}

if (btnSlide) {
    const handleSlideDown = (e) => {
        e.preventDefault();
        if (currentState === STATE.PLAYING) player.slide();
    };
    const handleSlideUp = (e) => {
        e.preventDefault();
        if (currentState === STATE.PLAYING && player) player.stopSlide();
    };
    
    btnSlide.addEventListener('mousedown', handleSlideDown);
    btnSlide.addEventListener('touchstart', handleSlideDown, {passive: false});
    
    btnSlide.addEventListener('mouseup', handleSlideUp);
    btnSlide.addEventListener('mouseleave', handleSlideUp);
    btnSlide.addEventListener('touchend', handleSlideUp, {passive: false});
    btnSlide.addEventListener('touchcancel', handleSlideUp, {passive: false});
}

// Update Total Questions in Main Menu
const totalQDisplay = document.getElementById('total-questions-display');
if (totalQDisplay && typeof trafficQuestions !== 'undefined') {
    totalQDisplay.innerText = trafficQuestions.length;
}

requestAnimationFrame(loop);
