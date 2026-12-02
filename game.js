// ============================================
// WEB DOOM - JavaScript Raycasting Engine
// ============================================

// Localization system
const translations = {
    en: {
        startBtn: 'START GAME',
        supportLabel: 'Buy me a pizza',
        restartBtn: 'PLAY AGAIN',
        instrMove: 'WASD / Arrows - movement',
        instrTurn: 'Mouse / Q,E - turn',
        instrShoot: 'LMB / Space - shoot',
        gameOver: 'GAME OVER',
        killsLabel: 'Enemies killed:',
        winTitle: 'VICTORY!',
        winText: 'All enemies destroyed!',
        muteTitle: 'Toggle music',
        pauseTitle: 'PAUSED',
        pauseHint: 'Press ESC to continue',
        resumeBtn: 'CONTINUE',
        quitBtn: 'QUIT TO MENU',
        mainMenuBtn: 'MAIN MENU'
    },
    de: {
        startBtn: 'SPIEL STARTEN',
        supportLabel: 'Spendier mir eine Pizza',
        restartBtn: 'NOCHMAL SPIELEN',
        instrMove: 'WASD / Pfeile - Bewegung',
        instrTurn: 'Maus / Q,E - Drehen',
        instrShoot: 'LMT / Leertaste - Schießen',
        gameOver: 'SPIEL VORBEI',
        killsLabel: 'Feinde getötet:',
        winTitle: 'SIEG!',
        winText: 'Alle Feinde vernichtet!',
        muteTitle: 'Musik ein/aus',
        pauseTitle: 'PAUSE',
        pauseHint: 'ESC drücken um fortzufahren',
        resumeBtn: 'FORTSETZEN',
        quitBtn: 'ZUM MENÜ',
        mainMenuBtn: 'HAUPTMENÜ'
    },
    ru: {
        startBtn: 'НАЧАТЬ ИГРУ',
        supportLabel: 'Угости меня пиццей',
        restartBtn: 'ИГРАТЬ СНОВА',
        instrMove: 'WASD / Стрелки - движение',
        instrTurn: 'Мышь / Q,E - поворот',
        instrShoot: 'ЛКМ / Пробел - стрельба',
        gameOver: 'GAME OVER',
        killsLabel: 'Убито врагов:',
        winTitle: 'ПОБЕДА!',
        winText: 'Все враги уничтожены!',
        muteTitle: 'Вкл/Выкл музыку',
        pauseTitle: 'ПАУЗА',
        pauseHint: 'Нажмите ESC чтобы продолжить',
        resumeBtn: 'ПРОДОЛЖИТЬ',
        quitBtn: 'ВЫЙТИ В МЕНЮ',
        mainMenuBtn: 'В ГЛАВНОЕ МЕНЮ'
    }
};

function setLanguage(lang) {
    document.documentElement.lang = lang;
    const t = translations[lang];
    
    // Update UI elements
    document.getElementById('start-btn').textContent = t.startBtn;
    document.getElementById('support-label').textContent = t.supportLabel;
    document.getElementById('restart-btn').textContent = t.restartBtn;
    document.getElementById('win-restart-btn').textContent = t.restartBtn;
    document.getElementById('instr-move').textContent = t.instrMove;
    document.getElementById('instr-turn').textContent = t.instrTurn;
    document.getElementById('instr-shoot').textContent = t.instrShoot;
    document.getElementById('gameover-title').textContent = t.gameOver;
    document.getElementById('kills-label').textContent = t.killsLabel;
    document.getElementById('win-title').textContent = t.winTitle;
    document.getElementById('win-text').textContent = t.winText;
    document.getElementById('mute-btn').title = t.muteTitle;
    
    // Pause screen
    document.getElementById('pause-title').textContent = t.pauseTitle;
    document.getElementById('pause-hint').textContent = t.pauseHint;
    document.getElementById('resume-btn').textContent = t.resumeBtn;
    document.getElementById('quit-btn').textContent = t.quitBtn;
    
    // Game over menu button
    document.getElementById('gameover-menu-btn').textContent = t.mainMenuBtn;
    
    // Update active button
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.lang === lang) {
            btn.classList.add('active');
        }
    });
}

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const minimapCanvas = document.getElementById('minimap');
const minimapCtx = minimapCanvas.getContext('2d');

// Game settings
// Preserve the original 60-degree horizontal field of view at a 960:600 aspect ratio.
const HORIZONTAL_PROJECTION_SCALE = (960 / 600 / 2) / Math.tan(Math.PI / 6);
let projectionDistance;
const NUM_RAYS = 240;
const MAX_DEPTH = 20;
const TILE_SIZE = 64;

minimapCanvas.width = 150;
minimapCanvas.height = 150;

// Map layout (1 = wall, 0 = empty, 2 = enemy room 1, 3 = enemy room 2)
// Room 2 enemies are "sleeping" until player enters room 2
const MAP = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 1, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 2, 0, 1, 0, 2, 2, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 0, 0, 2, 2, 0, 0, 0, 1, 1, 0, 1, 1, 0, 3, 0, 0, 3, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 3, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 3, 0, 1, 1, 0, 1, 1, 0, 3, 0, 1, 0, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

const MAP_WIDTH = MAP[0].length;
const MAP_HEIGHT = MAP.length;

// Room 2 zone (where enemies wake up)
const ROOM2_ZONE = {
    minX: 16 * TILE_SIZE,
    maxX: 24 * TILE_SIZE,
    minY: 9 * TILE_SIZE,
    maxY: 22 * TILE_SIZE
};

let room2Activated = false;

// Player state
const player = {
    x: 1.5 * TILE_SIZE,
    y: 1.5 * TILE_SIZE,
    angle: 0,
    health: 100,
    ammo: 50,
    kills: 0,
    speed: 3,
    rotSpeed: 0.05
};

// Enemies
let enemies = [];

// Projectiles (fireballs)
let projectiles = [];

// Healthpacks
let healthpacks = [];

// Game state
let gameRunning = false;
let gamePaused = false;
let keys = {};
let mouseX = 0;
let shooting = false;
let shootCooldown = 0;

// Wall textures (procedurally generated)
const wallColors = [
    { base: '#4a3728', dark: '#2d2118', light: '#6b5040' },  // Brown brick
    { base: '#3d3d3d', dark: '#252525', light: '#555555' },  // Gray stone
    { base: '#8b0000', dark: '#5c0000', light: '#aa2020' }   // Red hell
];

// UI Elements
const healthFill = document.getElementById('health-fill');
const healthText = document.getElementById('health-text');
const ammoText = document.getElementById('ammo-text');
const killsText = document.getElementById('kills-text');
const damageOverlay = document.getElementById('damage-overlay');
const weaponEl = document.getElementById('weapon');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const winScreen = document.getElementById('win-screen');
const pauseScreen = document.getElementById('pause-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const winRestartBtn = document.getElementById('win-restart-btn');
const resumeBtn = document.getElementById('resume-btn');
const quitBtn = document.getElementById('quit-btn');
const gameoverMenuBtn = document.getElementById('gameover-menu-btn');
const finalKillsEl = document.getElementById('final-kills');
const gameMusic = document.getElementById('game-music');
const gameOverSound = document.getElementById('gameover-sound');
const muteBtn = document.getElementById('mute-btn');

// Audio state
let musicMuted = false;

// Enemy sprites
const enemySprites = {
    normal: { img: new Image(), loaded: false, frameCount: 1 },
    pinky: { img: new Image(), loaded: false, frameCount: 4 }
};

// The sprite strip uses the four composited GIF frames, each displayed for 150 ms.
const PINKY_FRAME_DURATION = 150;
let lastFrameTime = 0;

enemySprites.normal.img.src = 'eh.png';
enemySprites.normal.img.onload = () => { enemySprites.normal.loaded = true; };

enemySprites.pinky.img.onload = () => { enemySprites.pinky.loaded = true; };
enemySprites.pinky.img.src = 'sprites/pinky-frames.png';

// Weapon animation frames
const weaponFrames = [];
let weaponFramesLoaded = 0;
const TOTAL_WEAPON_FRAMES = 6;

for (let i = 1; i <= TOTAL_WEAPON_FRAMES; i++) {
    const img = new Image();
    img.src = `Weapon/${i}.png`;
    img.onload = () => { weaponFramesLoaded++; };
    weaponFrames.push(img);
}

// Weapon animation state
const weapon = {
    currentFrame: 5,        // Frame 6 (index 5) is idle
    isAnimating: false,
    animationTimer: 0,
    frameDelay: 4           // Frames to wait between animation frames (faster = smaller)
};

// Healthpack sprite
const healthpackSprite = new Image();
healthpackSprite.src = 'healing.png';
let healthpackSpriteLoaded = false;
healthpackSprite.onload = () => { healthpackSpriteLoaded = true; };

// Healthpack class
class Healthpack {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.healAmount = 25;
        this.radius = 20;
        this.active = true;
        this.bobPhase = Math.random() * Math.PI * 2;  // Random start phase for bobbing
    }
    
    update() {
        if (!this.active) return;
        
        // Bobbing animation
        this.bobPhase += 0.05;
        
        // Check player collision
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < this.radius + 15) {
            // Only heal if not at full health
            if (player.health < 100) {
                this.active = false;
                player.health = Math.min(100, player.health + this.healAmount);
                updateHUD();
            }
        }
    }
}

// Fireball projectile class
class Fireball {
    constructor(x, y, targetX, targetY) {
        this.x = x;
        this.y = y;
        this.speed = 4;
        this.radius = 8;
        this.damage = 15;
        this.active = true;
        
        // Calculate direction towards target
        const dx = targetX - x;
        const dy = targetY - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        this.vx = (dx / dist) * this.speed;
        this.vy = (dy / dist) * this.speed;
        
        // Visual effect
        this.pulsePhase = 0;
    }
    
    update() {
        if (!this.active) return;
        
        // Move fireball
        this.x += this.vx;
        this.y += this.vy;
        
        // Pulse animation
        this.pulsePhase += 0.3;
        
        // Check wall collision
        const mapX = Math.floor(this.x / TILE_SIZE);
        const mapY = Math.floor(this.y / TILE_SIZE);
        
        if (mapX < 0 || mapX >= MAP_WIDTH || mapY < 0 || mapY >= MAP_HEIGHT || MAP[mapY][mapX] === 1) {
            this.active = false;
            return;
        }
        
        // Check player collision
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < this.radius + 15) {  // 15 = player radius
            this.active = false;
            player.health -= this.damage;
            showDamage();
            updateHUD();
        }
    }
}

// Pathfinding - BFS algorithm
function findPath(startX, startY, endX, endY) {
    const startTileX = Math.floor(startX / TILE_SIZE);
    const startTileY = Math.floor(startY / TILE_SIZE);
    const endTileX = Math.floor(endX / TILE_SIZE);
    const endTileY = Math.floor(endY / TILE_SIZE);
    
    // If start or end is invalid, return null
    if (startTileX < 0 || startTileX >= MAP_WIDTH || startTileY < 0 || startTileY >= MAP_HEIGHT) return null;
    if (endTileX < 0 || endTileX >= MAP_WIDTH || endTileY < 0 || endTileY >= MAP_HEIGHT) return null;
    if (MAP[endTileY][endTileX] === 1) return null;
    
    // BFS
    const queue = [[startTileX, startTileY]];
    const visited = new Set();
    const parent = new Map();
    
    visited.add(`${startTileX},${startTileY}`);
    
    const directions = [
        [0, -1], [0, 1], [-1, 0], [1, 0],  // Cardinal
        [-1, -1], [-1, 1], [1, -1], [1, 1]  // Diagonal
    ];
    
    while (queue.length > 0) {
        const [cx, cy] = queue.shift();
        
        if (cx === endTileX && cy === endTileY) {
            // Reconstruct path
            const path = [];
            let current = `${endTileX},${endTileY}`;
            while (current) {
                const [x, y] = current.split(',').map(Number);
                path.unshift({ x: (x + 0.5) * TILE_SIZE, y: (y + 0.5) * TILE_SIZE });
                current = parent.get(current);
            }
            return path;
        }
        
        for (const [dx, dy] of directions) {
            const nx = cx + dx;
            const ny = cy + dy;
            const key = `${nx},${ny}`;
            
            if (nx >= 0 && nx < MAP_WIDTH && ny >= 0 && ny < MAP_HEIGHT &&
                !visited.has(key) && MAP[ny][nx] !== 1) {
                
                // For diagonal movement, check that we can actually move diagonally
                if (dx !== 0 && dy !== 0) {
                    if (MAP[cy][nx] === 1 || MAP[ny][cx] === 1) continue;
                }
                
                visited.add(key);
                parent.set(key, `${cx},${cy}`);
                queue.push([nx, ny]);
            }
        }
    }
    
    return null; // No path found
}

// Enemy class with smart pathfinding and line of sight
class Enemy {
    constructor(x, y, room = 1, spriteType = 'normal') {
        this.x = x;
        this.y = y;
        this.spriteType = spriteType;  // 'normal' or 'pinky'
        this.moving = false;
        this.walkAnimationTime = 0;
        
        // Different stats for different enemy types
        if (spriteType === 'pinky') {
            this.health = 50;       // Pinky is tougher
            this.speed = 2.5;       // Pinky is faster
            this.damage = 15;       // Pinky hits harder (melee)
            this.isRanged = false;
            this.attackRange = 80;
        } else {
            // Normal enemy (eh) - ranged with fireballs
            this.health = 25;
            this.speed = 1.5;       // Slower - keeps distance
            this.damage = 15;       // Fireball damage
            this.isRanged = true;
            this.attackRange = 300; // Shoots from far
            this.minRange = 150;    // Keeps this distance from player
        }
        
        this.attackCooldown = 0;
        this.sightRange = 350;  // Vision radius
        this.size = 30;
        this.color = '#00aa00';
        this.active = true;
        this.deathTimer = 0;
        
        // Room system - enemies in room 2 are sleeping
        this.room = room;
        this.sleeping = (room === 2);
        
        // Vision and alert system
        this.alerted = false;           // Has the enemy spotted the player?
        this.lastKnownPlayerX = 0;      // Last known player position
        this.lastKnownPlayerY = 0;
        this.lostPlayerTimer = 0;       // Time since losing sight of player
        this.searchTime = 180;          // How long to search (3 seconds at 60fps)
        
        // Pathfinding
        this.path = [];
        this.pathUpdateTimer = 0;
        this.pathUpdateInterval = 30;
        this.currentPathIndex = 0;
    }

    wakeUp() {
        this.sleeping = false;
    }
    
    // Check if enemy can see the player (line of sight)
    canSeePlayer() {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Too far to see
        if (dist > this.sightRange) {
            return false;
        }
        
        // Check for walls between enemy and player
        const steps = Math.floor(dist / 8);
        if (steps === 0) return true;
        
        const stepX = dx / steps;
        const stepY = dy / steps;
        
        for (let i = 1; i < steps; i++) {
            const checkX = this.x + stepX * i;
            const checkY = this.y + stepY * i;
            const mapX = Math.floor(checkX / TILE_SIZE);
            const mapY = Math.floor(checkY / TILE_SIZE);
            
            if (mapX >= 0 && mapX < MAP_WIDTH && mapY >= 0 && mapY < MAP_HEIGHT) {
                if (MAP[mapY][mapX] === 1) {
                    return false; // Wall blocks line of sight
                }
            }
        }
        
        return true; // Clear line of sight
    }

    update() {
        if (!this.active) {
            this.deathTimer++;
            return;
        }
        
        // Sleeping enemies don't move or attack
        if (this.sleeping) {
            return;
        }

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Check if enemy can see the player
        const canSee = this.canSeePlayer();
        
        if (canSee) {
            // Spotted the player!
            this.alerted = true;
            this.lastKnownPlayerX = player.x;
            this.lastKnownPlayerY = player.y;
            this.lostPlayerTimer = 0;
        } else if (this.alerted) {
            // Lost sight of player - start counting
            this.lostPlayerTimer++;
            
            // Give up searching after a while
            if (this.lostPlayerTimer > this.searchTime) {
                this.alerted = false;
                this.path = [];
            }
        }
        
        // Only act if alerted
        if (!this.alerted) {
            return; // Stand idle - hasn't seen the player yet
        }

        // Update path periodically - go to last known position
        this.pathUpdateTimer++;
        if (this.pathUpdateTimer >= this.pathUpdateInterval || this.path.length === 0) {
            this.pathUpdateTimer = 0;
            
            // If can see player, go directly to them; otherwise go to last known position
            if (canSee) {
                this.path = findPath(this.x, this.y, player.x, player.y);
            } else {
                this.path = findPath(this.x, this.y, this.lastKnownPlayerX, this.lastKnownPlayerY);
            }
            this.currentPathIndex = 1;
        }

        // Move along path
        // Ranged enemies try to keep distance, melee enemies close in
        const shouldMove = this.isRanged 
            ? (dist > this.attackRange || dist < this.minRange)
            : (dist > this.attackRange);
        
        if (shouldMove) {
            // Ranged enemy too close - back away
            if (this.isRanged && dist < this.minRange) {
                const fleeX = this.x - (dx / dist) * this.speed;
                const fleeY = this.y - (dy / dist) * this.speed;
                
                if (!this.checkWallCollision(fleeX, this.y)) {
                    this.x = fleeX;
                }
                if (!this.checkWallCollision(this.x, fleeY)) {
                    this.y = fleeY;
                }
            } else if (this.path && this.path.length > this.currentPathIndex) {
                const target = this.path[this.currentPathIndex];
                const tdx = target.x - this.x;
                const tdy = target.y - this.y;
                const tdist = Math.sqrt(tdx * tdx + tdy * tdy);
                
                if (tdist < 10) {
                    this.currentPathIndex++;
                } else {
                    const moveX = (tdx / tdist) * this.speed;
                    const moveY = (tdy / tdist) * this.speed;
                    
                    const newX = this.x + moveX;
                    const newY = this.y + moveY;
                    
                    if (!this.checkWallCollision(newX, this.y)) {
                        this.x = newX;
                    }
                    if (!this.checkWallCollision(this.x, newY)) {
                        this.y = newY;
                    }
                }
            }
        }

        // Attack player only if can see them and in range
        if (canSee && dist < this.attackRange && this.attackCooldown <= 0) {
            this.attack();
            // Ranged enemies have longer cooldown
            this.attackCooldown = this.isRanged ? 90 : 60;
        }

        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
    }

    checkWallCollision(x, y) {
        const margin = 10;
        const checkPoints = [
            [x - margin, y - margin],
            [x + margin, y - margin],
            [x - margin, y + margin],
            [x + margin, y + margin]
        ];
        
        for (const [px, py] of checkPoints) {
            const mapX = Math.floor(px / TILE_SIZE);
            const mapY = Math.floor(py / TILE_SIZE);
            
            if (mapX < 0 || mapX >= MAP_WIDTH || mapY < 0 || mapY >= MAP_HEIGHT) {
                return true;
            }
            if (MAP[mapY][mapX] === 1) {
                return true;
            }
        }
        return false;
    }

    attack() {
        if (this.isRanged) {
            // Shoot fireball at player
            const fireball = new Fireball(this.x, this.y, player.x, player.y);
            projectiles.push(fireball);
        } else {
            // Melee attack
            player.health -= this.damage;
            showDamage();
            updateHUD();
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.active = false;
        player.kills++;
        updateHUD();
    }
}

// Initialize enemies from map
function initEnemies() {
    enemies = [];
    projectiles = [];  // Clear fireballs
    healthpacks = [];  // Clear healthpacks
    room2Activated = false;
    
    // Place healthpacks on the map
    // Healthpack 1: Room 1 (near center)
    healthpacks.push(new Healthpack(7.5 * TILE_SIZE, 8.5 * TILE_SIZE));
    // Healthpack 2: Room 2 (in the new area)
    healthpacks.push(new Healthpack(20.5 * TILE_SIZE, 17.5 * TILE_SIZE));
    
    let enemyCount = 0;
    
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            // Room 1 enemies (spawn type 2)
            if (MAP[y][x] === 2) {
                // Alternate between normal and pinky
                const spriteType = (enemyCount % 2 === 0) ? 'normal' : 'pinky';
                enemies.push(new Enemy(
                    (x + 0.5) * TILE_SIZE,
                    (y + 0.5) * TILE_SIZE,
                    1,  // Room 1
                    spriteType
                ));
                enemyCount++;
            }
            // Room 2 enemies (spawn type 3) - sleeping
            if (MAP[y][x] === 3) {
                // Alternate between normal and pinky
                const spriteType = (enemyCount % 2 === 0) ? 'normal' : 'pinky';
                enemies.push(new Enemy(
                    (x + 0.5) * TILE_SIZE,
                    (y + 0.5) * TILE_SIZE,
                    2,  // Room 2 - will be sleeping
                    spriteType
                ));
                enemyCount++;
            }
        }
    }
}

// Check if player entered room 2
function checkRoom2Activation() {
    if (room2Activated) return;
    
    if (player.x >= ROOM2_ZONE.minX && player.x <= ROOM2_ZONE.maxX &&
        player.y >= ROOM2_ZONE.minY && player.y <= ROOM2_ZONE.maxY) {
        
        room2Activated = true;
        
        // Wake up all room 2 enemies!
        for (const enemy of enemies) {
            if (enemy.room === 2) {
                enemy.wakeUp();
            }
        }
        
        console.log('⚠️ ROOM 2 ACTIVATED! Enemies awakened!');
    }
}

// Show damage effect
function showDamage() {
    damageOverlay.classList.add('active');
    setTimeout(() => damageOverlay.classList.remove('active'), 300);
}

// Update HUD
function updateHUD() {
    healthFill.style.width = `${Math.max(0, player.health)}%`;
    healthText.textContent = Math.max(0, player.health);
    ammoText.textContent = player.ammo;
    killsText.textContent = player.kills;
}

// Raycasting engine
function castRays() {
    const rays = [];
    const columnWidth = canvas.width / NUM_RAYS;
    const centerX = canvas.width / 2;
    
    for (let i = 0; i < NUM_RAYS; i++) {
        const offset = (i + 0.5) * columnWidth - centerX;
        const rayAngle = player.angle + Math.atan(offset / projectionDistance);
        const ray = castSingleRay(rayAngle);
        ray.screenX = i;
        rays.push(ray);
    }
    
    return rays;
}

function castSingleRay(angle) {
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    
    let distance = 0;
    let hitWall = false;
    let wallType = 1;
    let textureX = 0;
    let hitVertical = false;
    
    const stepSize = 1;
    
    while (!hitWall && distance < MAX_DEPTH * TILE_SIZE) {
        distance += stepSize;
        
        const testX = player.x + cos * distance;
        const testY = player.y + sin * distance;
        
        const mapX = Math.floor(testX / TILE_SIZE);
        const mapY = Math.floor(testY / TILE_SIZE);
        
        if (mapX < 0 || mapX >= MAP_WIDTH || mapY < 0 || mapY >= MAP_HEIGHT) {
            hitWall = true;
            distance = MAX_DEPTH * TILE_SIZE;
        } else if (MAP[mapY][mapX] === 1) {
            hitWall = true;
            wallType = ((mapX + mapY) % 3);
            
            // Calculate texture X coordinate
            const hitX = testX - mapX * TILE_SIZE;
            const hitY = testY - mapY * TILE_SIZE;
            
            if (Math.abs(hitX) < 2 || Math.abs(hitX - TILE_SIZE) < 2) {
                textureX = hitY / TILE_SIZE;
                hitVertical = true;
            } else {
                textureX = hitX / TILE_SIZE;
                hitVertical = false;
            }
        }
    }
    
    // Fix fisheye effect
    const correctedDistance = distance * Math.cos(angle - player.angle);
    
    return {
        distance: correctedDistance,
        wallType,
        textureX,
        hitVertical,
        angle
    };
}

// Update weapon animation
function updateWeapon() {
    if (weapon.isAnimating) {
        weapon.animationTimer++;
        
        if (weapon.animationTimer >= weapon.frameDelay) {
            weapon.animationTimer = 0;
            weapon.currentFrame++;
            
            // Animation complete - back to idle (frame 6, index 5)
            if (weapon.currentFrame >= TOTAL_WEAPON_FRAMES) {
                weapon.currentFrame = 5;  // Idle frame
                weapon.isAnimating = false;
            }
        }
    }
}

// Render weapon on screen
function renderWeapon() {
    if (weaponFramesLoaded < TOTAL_WEAPON_FRAMES) return;
    
    const frameImg = weaponFrames[weapon.currentFrame];
    if (!frameImg) return;
    
    // Calculate weapon size and position (reduced by half)
    const weaponHeight = canvas.height * 0.3;
    const weaponWidth = weaponHeight * (frameImg.width / frameImg.height);
    const weaponX = (canvas.width - weaponWidth) / 2;
    const weaponY = canvas.height - weaponHeight + 10;
    
    // Add slight bobbing when moving
    let bobOffset = 0;
    if (keys['w'] || keys['ц'] || keys['s'] || keys['ы'] || 
        keys['a'] || keys['ф'] || keys['d'] || keys['в'] ||
        keys['arrowup'] || keys['arrowdown']) {
        bobOffset = Math.sin(Date.now() / 100) * 5;
    }
    
    ctx.drawImage(
        frameImg,
        weaponX,
        weaponY + bobOffset,
        weaponWidth,
        weaponHeight
    );
}

// Render the scene
function render() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw sky (gradient)
    const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height / 2);
    skyGradient.addColorStop(0, '#1a0a0a');
    skyGradient.addColorStop(0.5, '#2d1515');
    skyGradient.addColorStop(1, '#4a2020');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height / 2);
    
    // Draw floor (gradient)
    const floorGradient = ctx.createLinearGradient(0, canvas.height / 2, 0, canvas.height);
    floorGradient.addColorStop(0, '#2a2a2a');
    floorGradient.addColorStop(0.3, '#1a1a1a');
    floorGradient.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = floorGradient;
    ctx.fillRect(0, canvas.height / 2, canvas.width, canvas.height / 2);
    
    // Cast rays and render walls
    const rays = castRays();
    const columnWidth = canvas.width / NUM_RAYS;
    
    for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];
        const wallHeight = (TILE_SIZE * canvas.height) / ray.distance;
        const wallTop = (canvas.height - wallHeight) / 2;
        
        // Get wall color based on distance and type
        const colors = wallColors[ray.wallType];
        const shade = Math.min(1, ray.distance / (MAX_DEPTH * TILE_SIZE));
        const darken = ray.hitVertical ? 0.7 : 1;
        
        // Create wall gradient
        const wallGradient = ctx.createLinearGradient(0, wallTop, 0, wallTop + wallHeight);
        wallGradient.addColorStop(0, shadeColor(colors.light, shade * darken));
        wallGradient.addColorStop(0.5, shadeColor(colors.base, shade * darken));
        wallGradient.addColorStop(1, shadeColor(colors.dark, shade * darken));
        
        ctx.fillStyle = wallGradient;
        ctx.fillRect(i * columnWidth, wallTop, columnWidth + 1, wallHeight);
        
        // Add brick pattern
        if (ray.distance < MAX_DEPTH * TILE_SIZE * 0.5) {
            const brickRows = Math.floor(wallHeight / 20);
            for (let row = 0; row < brickRows; row++) {
                const brickY = wallTop + row * (wallHeight / brickRows);
                ctx.strokeStyle = shadeColor('#000000', 0.7);
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(i * columnWidth, brickY);
                ctx.lineTo((i + 1) * columnWidth, brickY);
                ctx.stroke();
            }
        }
    }
    
    // Render enemies
    renderEnemies(rays);
    
    // Render projectiles (fireballs)
    renderProjectiles(rays);
    
    // Render healthpacks
    renderHealthpacks(rays);
    
    // Render minimap
    renderMinimap();
}

// Helper function to shade colors
function shadeColor(color, shade) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    
    const newR = Math.floor(r * (1 - shade * 0.8));
    const newG = Math.floor(g * (1 - shade * 0.8));
    const newB = Math.floor(b * (1 - shade * 0.8));
    
    return `rgb(${newR}, ${newG}, ${newB})`;
}

// Render enemies as sprites
function renderEnemies(rays) {
    // Sort enemies by distance (far to near)
    const sortedEnemies = enemies
        .map(enemy => {
            const dx = enemy.x - player.x;
            const dy = enemy.y - player.y;
            return {
                enemy,
                distance: Math.sqrt(dx * dx + dy * dy),
                angle: Math.atan2(dy, dx)
            };
        })
        .sort((a, b) => b.distance - a.distance);
    
    for (const { enemy, distance, angle } of sortedEnemies) {
        // Calculate angle relative to player
        let relativeAngle = angle - player.angle;
        
        // Normalize angle
        while (relativeAngle > Math.PI) relativeAngle -= 2 * Math.PI;
        while (relativeAngle < -Math.PI) relativeAngle += 2 * Math.PI;
        
        const depth = distance * Math.cos(relativeAngle);
        if (depth > 0) {
            const screenX = canvas.width / 2 + projectionDistance * Math.tan(relativeAngle);
            const spriteHeight = (TILE_SIZE * canvas.height) / distance;
            const spriteWidth = spriteHeight * 0.6;
            const spriteTop = (canvas.height - spriteHeight) / 2;
            
            // Check if enemy is behind a wall
            const rayIndex = Math.floor((screenX / canvas.width) * NUM_RAYS);
            if (rayIndex >= 0 && rayIndex < rays.length && depth < rays[rayIndex].distance) {
                // Get the correct sprite for this enemy
                const spriteData = enemySprites[enemy.spriteType] || enemySprites.normal;
                const spriteImg = spriteData.img;
                const spriteLoaded = spriteData.loaded;
                const frameWidth = spriteImg.width / spriteData.frameCount;
                
                // Draw enemy sprite
                if (enemy.active) {
                    if (spriteLoaded) {
                        // Calculate darkness based on distance
                        const darkness = Math.min(0.8, distance / (MAX_DEPTH * TILE_SIZE));
                        
                        // Draw the sprite image
                        const frame = enemy.moving
                            ? Math.floor(enemy.walkAnimationTime / PINKY_FRAME_DURATION) % spriteData.frameCount
                            : 0;
                        const imgWidth = spriteHeight * (frameWidth / spriteImg.height);
                        ctx.save();
                        ctx.globalAlpha = 1 - darkness * 0.5;
                        ctx.drawImage(
                            spriteImg,
                            frame * frameWidth, 0, frameWidth, spriteImg.height,
                            screenX - imgWidth / 2,
                            spriteTop,
                            imgWidth,
                            spriteHeight
                        );
                        ctx.restore();
                    } else {
                        // Fallback: simple rectangle if image not loaded
                        const shade = Math.min(1, distance / (MAX_DEPTH * TILE_SIZE));
                        const fallbackColor = enemy.spriteType === 'pinky' ? '#FF69B4' : '#228B22';
                        ctx.fillStyle = shadeColor(fallbackColor, shade);
                        ctx.fillRect(
                            screenX - spriteWidth / 2,
                            spriteTop + spriteHeight * 0.2,
                            spriteWidth,
                            spriteHeight * 0.6
                        );
                    }
                } else {
                    // Dead enemy (on the ground) - rotated sprite
                    if (spriteLoaded) {
                        const deadHeight = spriteHeight * 0.3;
                        const imgWidth = deadHeight * (frameWidth / spriteImg.height);
                        ctx.save();
                        ctx.globalAlpha = 0.5;
                        ctx.translate(screenX, canvas.height / 2 + spriteHeight * 0.3);
                        ctx.rotate(Math.PI / 2);
                        ctx.drawImage(
                            spriteImg,
                            0, 0, frameWidth, spriteImg.height,
                            -imgWidth / 2,
                            -deadHeight / 2,
                            imgWidth,
                            deadHeight
                        );
                        ctx.restore();
                    } else {
                        const deadHeight = spriteHeight * 0.2;
                        const shade = Math.min(1, distance / (MAX_DEPTH * TILE_SIZE));
                        ctx.fillStyle = shadeColor('#1a4a1a', shade);
                        ctx.fillRect(
                            screenX - spriteWidth / 2,
                            canvas.height / 2 + spriteHeight * 0.2,
                            spriteWidth,
                            deadHeight
                        );
                    }
                }
            }
        }
    }
}

// Render projectiles (fireballs)
function renderProjectiles(rays) {
    for (const projectile of projectiles) {
        if (!projectile.active) continue;
        
        const dx = projectile.x - player.x;
        const dy = projectile.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        
        let relativeAngle = angle - player.angle;
        while (relativeAngle > Math.PI) relativeAngle -= 2 * Math.PI;
        while (relativeAngle < -Math.PI) relativeAngle += 2 * Math.PI;
        
        const depth = distance * Math.cos(relativeAngle);
        if (depth > 0) {
            const screenX = canvas.width / 2 + projectionDistance * Math.tan(relativeAngle);
            
            // Check if fireball is behind a wall
            const rayIndex = Math.floor((screenX / canvas.width) * NUM_RAYS);
            if (rayIndex >= 0 && rayIndex < rays.length && depth < rays[rayIndex].distance) {
                // Calculate size based on distance (reduced by half)
                const size = (TILE_SIZE * 0.25 * canvas.height) / distance;
                const screenY = canvas.height / 2;
                
                // Pulsing effect
                const pulse = 1 + Math.sin(projectile.pulsePhase) * 0.2;
                const drawSize = size * pulse;
                
                // Draw fireball glow
                const gradient = ctx.createRadialGradient(
                    screenX, screenY, 0,
                    screenX, screenY, drawSize
                );
                gradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
                gradient.addColorStop(0.3, 'rgba(255, 150, 0, 0.9)');
                gradient.addColorStop(0.6, 'rgba(255, 50, 0, 0.7)');
                gradient.addColorStop(1, 'rgba(100, 0, 0, 0)');
                
                ctx.beginPath();
                ctx.arc(screenX, screenY, drawSize, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();
                
                // Inner bright core
                ctx.beginPath();
                ctx.arc(screenX, screenY, drawSize * 0.3, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.fill();
            }
        }
    }
}

// Render healthpacks
function renderHealthpacks(rays) {
    for (const hp of healthpacks) {
        if (!hp.active) continue;
        
        const dx = hp.x - player.x;
        const dy = hp.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        
        let relativeAngle = angle - player.angle;
        while (relativeAngle > Math.PI) relativeAngle -= 2 * Math.PI;
        while (relativeAngle < -Math.PI) relativeAngle += 2 * Math.PI;
        
        const depth = distance * Math.cos(relativeAngle);
        if (depth > 0) {
            const screenX = canvas.width / 2 + projectionDistance * Math.tan(relativeAngle);
            
            // Check if healthpack is behind a wall
            const rayIndex = Math.floor((screenX / canvas.width) * NUM_RAYS);
            if (rayIndex >= 0 && rayIndex < rays.length && depth < rays[rayIndex].distance) {
                // Calculate size based on distance (reduced by half)
                const size = (TILE_SIZE * 0.2 * canvas.height) / distance;
                
                // Bobbing effect
                const bobOffset = Math.sin(hp.bobPhase) * (size * 0.1);
                const screenY = canvas.height / 2 + bobOffset;
                
                if (healthpackSpriteLoaded) {
                    // Draw healthpack sprite
                    const imgWidth = size * (healthpackSprite.width / healthpackSprite.height);
                    
                    // Apply distance-based darkness
                    const darkness = Math.min(0.7, distance / (MAX_DEPTH * TILE_SIZE));
                    ctx.save();
                    ctx.globalAlpha = 1 - darkness * 0.5;
                    ctx.drawImage(
                        healthpackSprite,
                        screenX - imgWidth / 2,
                        screenY - size / 2,
                        imgWidth,
                        size
                    );
                    ctx.restore();
                } else {
                    // Fallback: draw green cross
                    ctx.fillStyle = '#00ff00';
                    ctx.fillRect(screenX - size/6, screenY - size/2, size/3, size);
                    ctx.fillRect(screenX - size/2, screenY - size/6, size, size/3);
                }
            }
        }
    }
}

// Render minimap
function renderMinimap() {
    minimapCtx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    minimapCtx.fillRect(0, 0, 150, 150);
    
    const scale = 150 / (MAP_WIDTH * TILE_SIZE) * 2;
    const offsetX = 75 - player.x * scale;
    const offsetY = 75 - player.y * scale;
    
    // Draw walls
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            if (MAP[y][x] === 1) {
                minimapCtx.fillStyle = '#8b0000';
                minimapCtx.fillRect(
                    offsetX + x * TILE_SIZE * scale,
                    offsetY + y * TILE_SIZE * scale,
                    TILE_SIZE * scale,
                    TILE_SIZE * scale
                );
            }
        }
    }
    
    // Draw enemies
    for (const enemy of enemies) {
        if (enemy.active) {
            // Different colors for different enemy types
            minimapCtx.fillStyle = enemy.spriteType === 'pinky' ? '#FF69B4' : '#00ff00';
            minimapCtx.beginPath();
            minimapCtx.arc(
                offsetX + enemy.x * scale,
                offsetY + enemy.y * scale,
                4,
                0,
                Math.PI * 2
            );
            minimapCtx.fill();
        }
    }
    
    // Draw healthpacks
    for (const hp of healthpacks) {
        if (hp.active) {
            minimapCtx.fillStyle = '#00ff00';
            minimapCtx.beginPath();
            minimapCtx.arc(
                offsetX + hp.x * scale,
                offsetY + hp.y * scale,
                3,
                0,
                Math.PI * 2
            );
            minimapCtx.fill();
            // Draw cross
            minimapCtx.strokeStyle = '#ffffff';
            minimapCtx.lineWidth = 1;
            minimapCtx.beginPath();
            minimapCtx.moveTo(offsetX + hp.x * scale - 4, offsetY + hp.y * scale);
            minimapCtx.lineTo(offsetX + hp.x * scale + 4, offsetY + hp.y * scale);
            minimapCtx.moveTo(offsetX + hp.x * scale, offsetY + hp.y * scale - 4);
            minimapCtx.lineTo(offsetX + hp.x * scale, offsetY + hp.y * scale + 4);
            minimapCtx.stroke();
        }
    }
    
    // Draw player
    minimapCtx.fillStyle = '#ffff00';
    minimapCtx.beginPath();
    minimapCtx.arc(75, 75, 5, 0, Math.PI * 2);
    minimapCtx.fill();
    
    // Draw player direction
    minimapCtx.strokeStyle = '#ffff00';
    minimapCtx.lineWidth = 2;
    minimapCtx.beginPath();
    minimapCtx.moveTo(75, 75);
    minimapCtx.lineTo(
        75 + Math.cos(player.angle) * 15,
        75 + Math.sin(player.angle) * 15
    );
    minimapCtx.stroke();
}

// Player movement
function handleMovement() {
    let moveX = 0;
    let moveY = 0;
    
    const cos = Math.cos(player.angle);
    const sin = Math.sin(player.angle);
    
    // Forward/Backward
    if (keys['w'] || keys['ц'] || keys['arrowup']) {
        moveX += cos * player.speed;
        moveY += sin * player.speed;
    }
    if (keys['s'] || keys['ы'] || keys['arrowdown']) {
        moveX -= cos * player.speed;
        moveY -= sin * player.speed;
    }
    
    // Strafe
    if (keys['a'] || keys['ф']) {
        moveX += sin * player.speed;
        moveY -= cos * player.speed;
    }
    if (keys['d'] || keys['в']) {
        moveX -= sin * player.speed;
        moveY += cos * player.speed;
    }
    
    // Rotation
    if (keys['arrowleft'] || keys['q'] || keys['й']) {
        player.angle -= player.rotSpeed;
    }
    if (keys['arrowright'] || keys['e'] || keys['у']) {
        player.angle += player.rotSpeed;
    }
    
    // Apply movement with collision detection
    const newX = player.x + moveX;
    const newY = player.y + moveY;
    const margin = 15;
    
    // Helper function to check if position is valid
    function canMoveTo(x, y) {
        const checkPoints = [
            [x - margin, y - margin],
            [x + margin, y - margin],
            [x - margin, y + margin],
            [x + margin, y + margin],
            [x, y]
        ];
        
        for (const [px, py] of checkPoints) {
            const mapX = Math.floor(px / TILE_SIZE);
            const mapY = Math.floor(py / TILE_SIZE);
            
            if (mapX < 0 || mapX >= MAP_WIDTH || mapY < 0 || mapY >= MAP_HEIGHT) {
                return false;
            }
            if (MAP[mapY][mapX] === 1) {
                return false;
            }
        }
        return true;
    }
    
    // Try to move in X
    if (canMoveTo(newX, player.y)) {
        player.x = newX;
    }
    
    // Try to move in Y
    if (canMoveTo(player.x, newY)) {
        player.y = newY;
    }
}

// Shooting
function shoot() {
    if (shootCooldown > 0 || player.ammo <= 0 || weapon.isAnimating) return;
    
    player.ammo--;
    shootCooldown = 20; // Fire rate
    
    // Start weapon animation from frame 1
    weapon.isAnimating = true;
    weapon.currentFrame = 0;  // Start at frame 1 (index 0)
    weapon.animationTimer = 0;
    
    // Check if hitting an enemy
    const hitRange = 0.15; // How close to center to count as hit
    
    for (const enemy of enemies) {
        if (!enemy.active) continue;
        
        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        
        let relativeAngle = angle - player.angle;
        while (relativeAngle > Math.PI) relativeAngle -= 2 * Math.PI;
        while (relativeAngle < -Math.PI) relativeAngle += 2 * Math.PI;
        
        // Check if enemy is in crosshair
        if (Math.abs(relativeAngle) < hitRange && distance < MAX_DEPTH * TILE_SIZE) {
            // Check if there's a wall between player and enemy
            let blocked = false;
            const steps = Math.floor(distance / 5);
            const stepX = dx / steps;
            const stepY = dy / steps;
            
            for (let i = 1; i < steps; i++) {
                const checkX = player.x + stepX * i;
                const checkY = player.y + stepY * i;
                const mapX = Math.floor(checkX / TILE_SIZE);
                const mapY = Math.floor(checkY / TILE_SIZE);
                
                if (MAP[mapY][mapX] === 1) {
                    blocked = true;
                    break;
                }
            }
            
            if (!blocked) {
                enemy.takeDamage(15);
                break; // Only hit one enemy per shot
            }
        }
    }
    
    updateHUD();
}

// Game loop
function gameLoop() {
    if (!gameRunning || gamePaused) return;

    const now = performance.now();
    const elapsed = now - lastFrameTime;
    lastFrameTime = now;

    // Handle movement
    handleMovement();
    
    // Check if player entered room 2
    checkRoom2Activation();
    
    // Handle shooting cooldown
    if (shootCooldown > 0) shootCooldown--;
    
    // Handle continuous shooting
    if (shooting) shoot();
    
    // Update enemies
    for (const enemy of enemies) {
        const { x, y } = enemy;
        enemy.update();

        if (enemy.spriteType === 'pinky') {
            const moved = enemy.x !== x || enemy.y !== y;
            if (moved && enemy.moving) {
                enemy.walkAnimationTime += elapsed;
            }
            enemy.moving = moved;
        }
    }
    
    // Update projectiles (fireballs)
    for (const projectile of projectiles) {
        projectile.update();
    }
    // Remove inactive projectiles
    projectiles = projectiles.filter(p => p.active);
    
    // Update healthpacks
    for (const hp of healthpacks) {
        hp.update();
    }
    
    // Check game over
    if (player.health <= 0) {
        gameOver();
        return;
    }
    
    // Check win condition
    const activeEnemies = enemies.filter(e => e.active);
    if (activeEnemies.length === 0) {
        win();
        return;
    }
    
    // Update weapon animation
    updateWeapon();
    
    // Render
    render();
    
    // Render weapon on top
    renderWeapon();
    
    requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    // Reset player
    player.x = 1.5 * TILE_SIZE;
    player.y = 1.5 * TILE_SIZE;
    player.angle = 0;
    player.health = 100;
    player.ammo = 50;
    player.kills = 0;
    
    // Initialize enemies
    initEnemies();
    
    // Update HUD
    updateHUD();
    
    // Hide screens
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    winScreen.classList.add('hidden');
    
    // Hide cursor during gameplay
    document.body.classList.add('game-active');
    
    // Start game
    gameRunning = true;
    
    // Start music
    gameMusic.volume = 0.5;
    gameMusic.currentTime = 0;
    gameMusic.play().catch(e => console.log('Audio play failed:', e));
    
    // Lock pointer
    canvas.requestPointerLock();

    lastFrameTime = performance.now();
    gameLoop();
}

// Game over
function gameOver() {
    gameRunning = false;
    finalKillsEl.textContent = player.kills;
    gameOverScreen.classList.remove('hidden');
    document.exitPointerLock();
    gameMusic.pause();
    
    // Play game over sound
    gameOverSound.volume = 0.7;
    gameOverSound.currentTime = 0;
    gameOverSound.play().catch(e => console.log('Game over sound failed:', e));
    
    document.body.classList.remove('game-active');  // Show cursor
}

// Win
function win() {
    gameRunning = false;
    winScreen.classList.remove('hidden');
    document.exitPointerLock();
    gameMusic.pause();
    document.body.classList.remove('game-active');  // Show cursor
}

// Pause game
function pauseGame() {
    if (!gameRunning || gamePaused) return;
    
    gamePaused = true;
    pauseScreen.classList.remove('hidden');
    document.exitPointerLock();
    document.body.classList.remove('game-active');  // Show cursor
}

// Resume game
function resumeGame() {
    if (!gamePaused) return;
    
    gamePaused = false;
    pauseScreen.classList.add('hidden');
    document.body.classList.add('game-active');  // Hide cursor
    canvas.requestPointerLock();
    lastFrameTime = performance.now();
    gameLoop();  // Resume game loop
}

// Quit to menu
function quitToMenu() {
    gamePaused = false;
    gameRunning = false;
    pauseScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    document.body.classList.remove('game-active');
    gameMusic.pause();
}

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    
    // ESC to resume from pause (pause is triggered by pointerlockchange)
    if (e.key === 'Escape' && gamePaused) {
        resumeGame();
        return;
    }
    
    if (e.key === ' ' && gameRunning && !gamePaused) {
        e.preventDefault();
        shoot();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

document.addEventListener('mousemove', (e) => {
    if (gameRunning && document.pointerLockElement === canvas) {
        player.angle += e.movementX * 0.002;
    }
});

document.addEventListener('mousedown', (e) => {
    if (e.button === 0 && gameRunning) {
        shooting = true;
        shoot();
    }
});

document.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
        shooting = false;
    }
});

// Click to re-lock pointer
canvas.addEventListener('click', () => {
    if (gameRunning && !gamePaused) {
        canvas.requestPointerLock();
    }
});

// Detect when pointer lock is released (ESC pressed)
document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== canvas && gameRunning && !gamePaused) {
        // Pointer lock was released while game is running - pause the game
        pauseGame();
    }
});

// Button listeners
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
winRestartBtn.addEventListener('click', startGame);
resumeBtn.addEventListener('click', resumeGame);
quitBtn.addEventListener('click', quitToMenu);
gameoverMenuBtn.addEventListener('click', goToMainMenu);

// Go to main menu from game over screen
function goToMainMenu() {
    gameOverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    gameOverSound.pause();
    gameOverSound.currentTime = 0;
}

// Language toggle button
const langToggle = document.getElementById('lang-toggle');
const langSelect = document.getElementById('language-select');

langToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    langSelect.classList.toggle('hidden');
});

// Close language menu when clicking outside
document.addEventListener('click', (e) => {
    if (!langSelect.contains(e.target) && e.target !== langToggle) {
        langSelect.classList.add('hidden');
    }
});

// Language buttons
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        setLanguage(btn.dataset.lang);
        langSelect.classList.add('hidden');  // Close menu after selection
    });
});

// Mute button
muteBtn.addEventListener('click', () => {
    musicMuted = !musicMuted;
    gameMusic.muted = musicMuted;
    muteBtn.textContent = musicMuted ? '🔇' : '🔊';
});

// Hide CSS weapon - we use canvas rendering now
weaponEl.style.display = 'none';

// Initialize language
setLanguage(document.documentElement.lang);

function resizeGameCanvas() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    // Limit the backing resolution while retaining the browser window's aspect ratio.
    const scale = Math.min(1, 1920 / width, 600 / height);
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    projectionDistance = canvas.height * HORIZONTAL_PROJECTION_SCALE;
    render();
    renderWeapon();
}

window.addEventListener('resize', resizeGameCanvas);
resizeGameCanvas();
console.log('WEB DOOM initialized! Click START to begin.');

