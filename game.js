// ========================================
// 坦克大战游戏引擎 - Tank Battle Game
// ========================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏常量
const TILE_SIZE = 32;
const MAP_WIDTH = 25;
const MAP_HEIGHT = 18;
const TANK_SIZE = 28;
const BULLET_SIZE = 6;
const PLAYER_SPEED = 2;
const ENEMY_SPEED = 1.2;
const BULLET_SPEED = 5;
const SHOOT_COOLDOWN = 300;
const ENEMY_SHOOT_COOLDOWN = 1500;

// 游戏状态
let gameState = 'menu'; // menu, playing, paused, gameover, levelComplete, victory
let score = 0;
let lives = 3;
let currentLevel = 1;
let enemiesRemaining = 0;
let animationId = null;
let lastTime = 0;

// 输入状态
const keys = {};

// 游戏对象数组
let player = null;
let enemies = [];
let bullets = [];
let walls = [];
let steelWalls = [];
let waterTiles = [];
let grassTiles = [];
let particles = [];
let powerUps = [];

// 关卡地图 (0=空地, 1=砖墙, 2=钢墙, 3=水, 4=草地, 5=基地, 9=玩家起始位置)
const levels = [
    // 关卡 1
    [
        [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,9,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,2],
        [2,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,0,0,0,0,0,0,0,1,1,0,0,0,1,1,0,0,0,0,0,0,0,0,2],
        [2,0,0,0,0,0,0,0,0,1,1,0,0,0,1,1,0,0,0,0,0,0,0,0,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,0,0,5,0,0,0,0,0,0,0,0,1,1,0,2],
        [2,0,1,1,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,0,2],
        [2,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,2],
        [2,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
    ],
    // 关卡 2
    [
        [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,9,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,2],
        [2,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,2],
        [2,0,0,0,0,0,0,3,3,0,0,0,0,0,0,3,3,0,0,0,0,0,0,0,2],
        [2,0,0,0,0,0,0,3,3,0,0,0,0,0,0,3,3,0,0,0,0,0,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,2],
        [2,0,0,0,0,0,2,2,0,0,0,5,0,0,0,0,2,2,0,0,0,0,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,0,0,0,3,3,0,0,0,0,0,0,0,0,0,0,3,3,0,0,0,0,0,2],
        [2,0,0,0,0,3,3,0,0,0,0,0,0,0,0,0,0,3,3,0,0,0,0,0,2],
        [2,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,2],
        [2,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,2],
        [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
    ],
    // 关卡 3
    [
        [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
        [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,9,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,2],
        [2,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,2],
        [2,0,0,0,0,0,0,0,2,2,0,0,0,0,0,2,2,0,0,0,0,0,0,0,2],
        [2,0,0,0,0,0,0,0,2,2,0,0,0,0,0,2,2,0,0,0,0,0,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,0,3,3,3,0,0,0,0,0,0,0,1,1,0,2],
        [2,0,1,1,0,0,0,0,0,0,0,3,3,3,0,0,0,0,0,0,0,1,1,0,2],
        [2,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,2],
        [2,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,2],
        [2,0,0,0,0,0,0,0,0,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,0,0,2],
        [2,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,2],
        [2,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,2],
        [2,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,2],
        [2,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,2],
        [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
    ],
];

// ========================================
// 游戏对象类
// ========================================

class Tank {
    constructor(x, y, color, speed, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.width = TANK_SIZE;
        this.height = TANK_SIZE;
        this.color = color;
        this.speed = speed;
        this.direction = 'up';
        this.isPlayer = isPlayer;
        this.alive = true;
        this.lastShot = 0;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.bulletPower = 1;
    }

    move(dx, dy) {
        const newX = this.x + dx;
        const newY = this.y + dy;

        // 边界检测
        if (newX < TILE_SIZE || newX + this.width > canvas.width - TILE_SIZE) return false;
        if (newY < TILE_SIZE || newY + this.height > canvas.height - TILE_SIZE) return false;

        // 墙壁碰撞检测
        if (this.checkWallCollision(newX, newY)) return false;

        // 坦克间碰撞检测
        if (this.checkTankCollision(newX, newY)) return false;

        this.x = newX;
        this.y = newY;
        return true;
    }

    checkWallCollision(newX, newY) {
        const corners = [
            { x: newX, y: newY },
            { x: newX + this.width, y: newY },
            { x: newX, y: newY + this.height },
            { x: newX + this.width, y: newY + this.height },
        ];

        for (const corner of corners) {
            const tileX = Math.floor(corner.x / TILE_SIZE);
            const tileY = Math.floor(corner.y / TILE_SIZE);

            for (const wall of walls) {
                if (wall.x === tileX && wall.y === tileY && wall.alive) {
                    return true;
                }
            }
            for (const wall of steelWalls) {
                if (wall.x === tileX && wall.y === tileY && wall.alive) {
                    return true;
                }
            }
            for (const water of waterTiles) {
                if (water.x === tileX && water.y === tileY) {
                    return true;
                }
            }
        }
        return false;
    }

    checkTankCollision(newX, newY) {
        const myRect = { x: newX, y: newY, w: this.width, h: this.height };

        // 检查与所有敌人的碰撞
        for (const enemy of enemies) {
            if (enemy !== this && enemy.alive) {
                if (rectIntersect(myRect, { x: enemy.x, y: enemy.y, w: enemy.width, h: enemy.height })) {
                    return true;
                }
            }
        }

        // 检查与玩家的碰撞
        if (!this.isPlayer && player && player.alive) {
            if (rectIntersect(myRect, { x: player.x, y: player.y, w: player.width, h: player.height })) {
                return true;
            }
        }

        return false;
    }

    shoot() {
        const now = Date.now();
        const cooldown = this.isPlayer ? SHOOT_COOLDOWN : ENEMY_SHOOT_COOLDOWN;
        if (now - this.lastShot < cooldown) return;

        this.lastShot = now;

        let bx, by;
        const offset = this.width / 2 - BULLET_SIZE / 2;
        switch (this.direction) {
            case 'up': bx = this.x + offset; by = this.y - BULLET_SIZE; break;
            case 'down': bx = this.x + offset; by = this.y + this.height; break;
            case 'left': bx = this.x - BULLET_SIZE; by = this.y + offset; break;
            case 'right': bx = this.x + this.width; by = this.y + offset; break;
        }

        bullets.push(new Bullet(bx, by, this.direction, this.isPlayer, this.bulletPower));

        // 播放射击音效（视觉反馈）
        if (this.isPlayer) {
            createMuzzleFlash(this.x + this.width / 2, this.y + this.height / 2, this.direction);
        }
    }

    update(deltaTime) {
        if (this.invincible) {
            this.invincibleTimer -= deltaTime;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }
    }

    draw() {
        if (!this.alive) return;

        ctx.save();

        // 无敌闪烁效果
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;

        ctx.translate(cx, cy);
        switch (this.direction) {
            case 'up': ctx.rotate(0); break;
            case 'right': ctx.rotate(Math.PI / 2); break;
            case 'down': ctx.rotate(Math.PI); break;
            case 'left': ctx.rotate(-Math.PI / 2); break;
        }
        ctx.translate(-cx, -cy);

        // 绘制坦克履带
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - 2, this.y, 6, this.height);
        ctx.fillRect(this.x + this.width - 4, this.y, 6, this.height);

        // 履带细节
        ctx.fillStyle = '#555';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(this.x - 2, this.y + i * 8, 6, 4);
            ctx.fillRect(this.x + this.width - 4, this.y + i * 8, 6, 4);
        }

        // 绘制坦克主体
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 6, this.y + 6, this.width - 12, this.height - 12);

        // 主体边框
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 6, this.y + 6, this.width - 12, this.height - 12);

        // 绘制炮塔
        ctx.fillStyle = this.isPlayer ? '#4a9' : '#a44';
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#222';
        ctx.stroke();

        // 绘制炮管
        ctx.fillStyle = '#222';
        ctx.fillRect(cx - 3, this.y - 4, 6, 14);

        // 绘制炮口
        ctx.fillStyle = '#444';
        ctx.fillRect(cx - 4, this.y - 6, 8, 4);

        ctx.restore();
    }

    takeDamage() {
        if (this.invincible) return false;

        if (this.isPlayer) {
            lives--;
            updateUI();
            createExplosion(this.x + this.width / 2, this.y + this.height / 2, '#4a9', 30);

            if (lives <= 0) {
                this.alive = false;
                gameOver();
            } else {
                // 重生
                this.invincible = true;
                this.invincibleTimer = 3000;
                this.x = TILE_SIZE * 1.5;
                this.y = TILE_SIZE * 2;
                this.direction = 'up';
            }
        } else {
            this.alive = false;
            score += 100;
            createExplosion(this.x + this.width / 2, this.y + this.height / 2, '#a44', 25);
            updateUI();
        }
        return true;
    }
}

class PlayerTank extends Tank {
    constructor(x, y) {
        super(x, y, '#3a7', PLAYER_SPEED, true);
        this.invincible = true;
        this.invincibleTimer = 2000;
    }
}

class EnemyTank extends Tank {
    constructor(x, y, type = 'basic') {
        const colors = { basic: '#a44', fast: '#a84', heavy: '#844' };
        const speeds = { basic: ENEMY_SPEED, fast: ENEMY_SPEED * 1.5, heavy: ENEMY_SPEED * 0.7 };
        super(x, y, colors[type], speeds[type], false);
        this.type = type;
        this.moveTimer = 0;
        this.moveInterval = 1000 + Math.random() * 2000;
        this.changeDirTimer = 0;
    }

    updateAI(deltaTime) {
        this.moveTimer += deltaTime;
        this.changeDirTimer += deltaTime;

        // 随机改变方向
        if (this.changeDirTimer > this.moveInterval) {
            this.changeDirTimer = 0;
            this.moveInterval = 1000 + Math.random() * 2000;

            const dirs = ['up', 'down', 'left', 'right'];
            this.direction = dirs[Math.floor(Math.random() * dirs.length)];
        }

        // 尝试向玩家方向移动
        if (player && player.alive) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;

            if (Math.random() < 0.3) {
                if (Math.abs(dx) > Math.abs(dy)) {
                    this.direction = dx > 0 ? 'right' : 'left';
                } else {
                    this.direction = dy > 0 ? 'down' : 'up';
                }
            }
        }

        // 移动
        let moved = false;
        switch (this.direction) {
            case 'up': moved = this.move(0, -this.speed); break;
            case 'down': moved = this.move(0, this.speed); break;
            case 'left': moved = this.move(-this.speed, 0); break;
            case 'right': moved = this.move(this.speed, 0); break;
        }

        // 如果撞墙，随机换方向
        if (!moved) {
            const dirs = ['up', 'down', 'left', 'right'];
            this.direction = dirs[Math.floor(Math.random() * dirs.length)];
        }

        // 随机射击
        if (Math.random() < 0.015) {
            this.shoot();
        }

        // 如果在玩家方向上，尝试射击
        if (player && player.alive) {
            const dx = Math.abs(player.x - this.x);
            const dy = Math.abs(player.y - this.y);
            const aligned = (this.direction === 'left' || this.direction === 'right') ? dy < TANK_SIZE : dx < TANK_SIZE;
            if (aligned && Math.random() < 0.05) {
                this.shoot();
            }
        }
    }
}

class Bullet {
    constructor(x, y, direction, isPlayer, power = 1) {
        this.x = x;
        this.y = y;
        this.width = BULLET_SIZE;
        this.height = BULLET_SIZE;
        this.direction = direction;
        this.speed = BULLET_SPEED;
        this.isPlayer = isPlayer;
        this.power = power;
        this.alive = true;
        this.trail = [];
    }

    update() {
        // 保存轨迹
        this.trail.push({ x: this.x, y: this.y, alpha: 1 });
        if (this.trail.length > 5) this.trail.shift();

        switch (this.direction) {
            case 'up': this.y -= this.speed; break;
            case 'down': this.y += this.speed; break;
            case 'left': this.x -= this.speed; break;
            case 'right': this.x += this.speed; break;
        }

        // 边界检测
        if (this.x < TILE_SIZE || this.x > canvas.width - TILE_SIZE ||
            this.y < TILE_SIZE || this.y > canvas.height - TILE_SIZE) {
            this.alive = false;
            createHitEffect(this.x, this.y);
        }

        // 墙壁碰撞
        this.checkWallCollision();

        // 坦克碰撞
        this.checkTankCollision();
    }

    checkWallCollision() {
        const tileX = Math.floor((this.x + this.width / 2) / TILE_SIZE);
        const tileY = Math.floor((this.y + this.height / 2) / TILE_SIZE);

        // 检查砖墙
        for (const wall of walls) {
            if (wall.x === tileX && wall.y === tileY && wall.alive) {
                wall.takeDamage(this.power);
                this.alive = false;
                createHitEffect(this.x, this.y);
                return;
            }
        }

        // 检查钢墙
        for (const wall of steelWalls) {
            if (wall.x === tileX && wall.y === tileY && wall.alive) {
                this.alive = false;
                createHitEffect(this.x, this.y);
                return;
            }
        }
    }

    checkTankCollision() {
        const myRect = { x: this.x, y: this.y, w: this.width, h: this.height };

        if (this.isPlayer) {
            // 玩家子弹击中敌人
            for (const enemy of enemies) {
                if (enemy.alive && rectIntersect(myRect, { x: enemy.x, y: enemy.y, w: enemy.width, h: enemy.height })) {
                    enemy.takeDamage();
                    this.alive = false;
                    createHitEffect(this.x, this.y);
                    return;
                }
            }
        } else {
            // 敌人子弹击中玩家
            if (player && player.alive && rectIntersect(myRect, { x: player.x, y: player.y, w: player.width, h: player.height })) {
                player.takeDamage();
                this.alive = false;
                createHitEffect(this.x, this.y);
            }
        }
    }

    draw() {
        if (!this.alive) return;

        // 绘制轨迹
        this.trail.forEach((t, i) => {
            t.alpha -= 0.15;
            if (t.alpha > 0) {
                ctx.globalAlpha = t.alpha * 0.5;
                ctx.fillStyle = this.isPlayer ? '#ff6' : '#f66';
                ctx.beginPath();
                ctx.arc(t.x + this.width / 2, t.y + this.height / 2, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        ctx.globalAlpha = 1;

        // 绘制子弹
        ctx.fillStyle = this.isPlayer ? '#ff0' : '#f44';
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.isPlayer ? '#ff0' : '#f44';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

class Wall {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.alive = true;
        this.health = 1;
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.alive = false;
            createWallBreakEffect(this.x * TILE_SIZE + TILE_SIZE / 2, this.y * TILE_SIZE + TILE_SIZE / 2);
        }
    }

    draw() {
        if (!this.alive) return;

        const px = this.x * TILE_SIZE;
        const py = this.y * TILE_SIZE;

        // 砖墙纹理
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // 砖块纹理线条
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;

        // 横线
        ctx.beginPath();
        ctx.moveTo(px, py + TILE_SIZE / 2);
        ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE / 2);
        ctx.stroke();

        // 竖线（交错）
        ctx.beginPath();
        ctx.moveTo(px + TILE_SIZE / 2, py);
        ctx.lineTo(px + TILE_SIZE / 2, py + TILE_SIZE / 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(px + TILE_SIZE / 4, py + TILE_SIZE / 2);
        ctx.lineTo(px + TILE_SIZE / 4, py + TILE_SIZE);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(px + TILE_SIZE * 3 / 4, py + TILE_SIZE / 2);
        ctx.lineTo(px + TILE_SIZE * 3 / 4, py + TILE_SIZE);
        ctx.stroke();

        // 高光
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE / 2);
    }
}

class SteelWall {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.alive = true;
    }

    draw() {
        if (!this.alive) return;

        const px = this.x * TILE_SIZE;
        const py = this.y * TILE_SIZE;

        // 钢墙
        ctx.fillStyle = '#666';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // 金属纹理
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

        // 铆钉
        ctx.fillStyle = '#999';
        const rivetSize = 3;
        ctx.fillRect(px + 4, py + 4, rivetSize, rivetSize);
        ctx.fillRect(px + TILE_SIZE - 7, py + 4, rivetSize, rivetSize);
        ctx.fillRect(px + 4, py + TILE_SIZE - 7, rivetSize, rivetSize);
        ctx.fillRect(px + TILE_SIZE - 7, py + TILE_SIZE - 7, rivetSize, rivetSize);

        // 高光
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(px, py, TILE_SIZE, 4);
        ctx.fillRect(px, py, 4, TILE_SIZE);
    }
}

class Water {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.offset = Math.random() * Math.PI * 2;
    }

    draw(time) {
        const px = this.x * TILE_SIZE;
        const py = this.y * TILE_SIZE;

        // 水波纹动画
        const wave = Math.sin(time * 0.003 + this.offset) * 3;

        ctx.fillStyle = '#4682B4';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // 波纹效果
        ctx.fillStyle = 'rgba(100, 180, 255, 0.3)';
        ctx.fillRect(px + wave, py + 4, TILE_SIZE - Math.abs(wave) * 2, 4);
        ctx.fillRect(px - wave, py + 14, TILE_SIZE - Math.abs(wave) * 2, 4);
        ctx.fillRect(px + wave * 0.5, py + 24, TILE_SIZE - Math.abs(wave), 4);

        // 边框
        ctx.strokeStyle = '#357abd';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
    }
}

class Grass {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    draw() {
        const px = this.x * TILE_SIZE;
        const py = this.y * TILE_SIZE;

        ctx.fillStyle = '#2d5a1e';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // 草丛纹理
        ctx.fillStyle = '#3d7a2e';
        for (let i = 0; i < 5; i++) {
            const gx = px + 4 + i * 5;
            const gy = py + 4 + (i % 2) * 8;
            ctx.fillRect(gx, gy, 3, 12);
            ctx.fillRect(gx + 2, gy - 2, 2, 8);
        }

        ctx.fillStyle = '#4a8a3a';
        for (let i = 0; i < 3; i++) {
            const gx = px + 8 + i * 7;
            const gy = py + 2 + (i % 2) * 10;
            ctx.fillRect(gx, gy, 2, 10);
        }
    }
}

class Particle {
    constructor(x, y, color, speed, size, life) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = (Math.random() - 0.5) * speed;
        this.vy = (Math.random() - 0.5) * speed;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.gravity = 0.1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.life--;
        this.size *= 0.98;
    }

    draw() {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

class Base {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.alive = true;
    }

    draw() {
        const px = this.x * TILE_SIZE;
        const py = this.y * TILE_SIZE;

        // 基地外观
        ctx.fillStyle = '#333';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // 基地图标
        ctx.fillStyle = this.alive ? '#ffd700' : '#666';
        ctx.beginPath();
        ctx.moveTo(px + TILE_SIZE / 2, py + 4);
        ctx.lineTo(px + TILE_SIZE - 4, py + TILE_SIZE / 2);
        ctx.lineTo(px + TILE_SIZE / 2, py + TILE_SIZE - 4);
        ctx.lineTo(px + 4, py + TILE_SIZE / 2);
        ctx.closePath();
        ctx.fill();

        // 发光效果
        if (this.alive) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffd700';
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
    }
}

// ========================================
// 工具函数
// ========================================

function rectIntersect(r1, r2) {
    return r1.x < r2.x + r2.w &&
           r1.x + r1.w > r2.x &&
           r1.y < r2.y + r2.h &&
           r1.y + r1.h > r2.y;
}

function createExplosion(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        const speed = 2 + Math.random() * 4;
        const size = 2 + Math.random() * 4;
        const life = 20 + Math.random() * 20;
        particles.push(new Particle(x, y, color, speed, size, life));
    }
    // 添加一些白色火花
    for (let i = 0; i < count / 2; i++) {
        particles.push(new Particle(x, y, '#fff', 3 + Math.random() * 3, 2, 15));
    }
    // 添加橙色火焰
    for (let i = 0; i < count / 3; i++) {
        particles.push(new Particle(x, y, '#ff8800', 2 + Math.random() * 2, 3, 25));
    }
}

function createHitEffect(x, y) {
    for (let i = 0; i < 8; i++) {
        particles.push(new Particle(x, y, '#ffaa00', 3, 2, 10));
    }
}

function createWallBreakEffect(x, y) {
    for (let i = 0; i < 15; i++) {
        particles.push(new Particle(x, y, '#8B4513', 2 + Math.random() * 3, 3, 20));
    }
}

function createMuzzleFlash(x, y, direction) {
    let fx = x, fy = y;
    const offset = 16;
    switch (direction) {
        case 'up': fy -= offset; break;
        case 'down': fy += offset; break;
        case 'left': fx -= offset; break;
        case 'right': fx += offset; break;
    }
    for (let i = 0; i < 5; i++) {
        particles.push(new Particle(fx, fy, '#ffff00', 1, 3, 5));
    }
}

// ========================================
// 地图加载
// ========================================

let base = null;

function loadLevel(levelIndex) {
    if (levelIndex > levels.length) {
        victory();
        return;
    }

    const levelMap = levels[levelIndex - 1];
    walls = [];
    steelWalls = [];
    waterTiles = [];
    grassTiles = [];
    bullets = [];
    particles = [];
    enemies = [];
    base = null;

    let playerStartX = TILE_SIZE * 1.5;
    let playerStartY = TILE_SIZE * 2;

    for (let y = 0; y < levelMap.length; y++) {
        for (let x = 0; x < levelMap[y].length; x++) {
            const tile = levelMap[y][x];
            switch (tile) {
                case 1: walls.push(new Wall(x, y)); break;
                case 2: steelWalls.push(new SteelWall(x, y)); break;
                case 3: waterTiles.push(new Water(x, y)); break;
                case 4: grassTiles.push(new Grass(x, y)); break;
                case 5:
                    base = new Base(x, y);
                    // 基地周围的保护墙
                    break;
                case 9:
                    playerStartX = x * TILE_SIZE + 2;
                    playerStartY = y * TILE_SIZE + 2;
                    break;
            }
        }
    }

    // 创建玩家
    player = new PlayerTank(playerStartX, playerStartY);

    // 生成敌人
    const enemyCount = 3 + levelIndex * 2;
    enemiesRemaining = enemyCount;
    const enemyTypes = ['basic', 'basic', 'fast', 'heavy'];
    const spawnPoints = [
        { x: canvas.width - TILE_SIZE * 2, y: TILE_SIZE * 2 },
        { x: canvas.width / 2, y: TILE_SIZE * 2 },
        { x: TILE_SIZE * 2, y: canvas.height - TILE_SIZE * 2 },
    ];

    let spawned = 0;
    const spawnInterval = setInterval(() => {
        if (gameState !== 'playing' || spawned >= enemyCount) {
            clearInterval(spawnInterval);
            return;
        }

        const spawnPoint = spawnPoints[spawned % spawnPoints.length];
        const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
        enemies.push(new EnemyTank(spawnPoint.x, spawnPoint.y, type));
        spawned++;

        // 生成特效
        createExplosion(spawnPoint.x + TANK_SIZE / 2, spawnPoint.y + TANK_SIZE / 2, '#f44', 10);
    }, 2000);

    updateUI();
}

// ========================================
// 输入处理
// ========================================

document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;

    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
    }

    // 暂停
    if (e.key.toLowerCase() === 'p' && gameState === 'playing') {
        gameState = 'paused';
    } else if (e.key.toLowerCase() === 'p' && gameState === 'paused') {
        gameState = 'playing';
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

function handleInput() {
    if (!player || !player.alive) return;

    let moved = false;
    if (keys['w'] || keys['arrowup']) {
        player.direction = 'up';
        moved = player.move(0, -player.speed);
    } else if (keys['s'] || keys['arrowdown']) {
        player.direction = 'down';
        moved = player.move(0, player.speed);
    } else if (keys['a'] || keys['arrowleft']) {
        player.direction = 'left';
        moved = player.move(-player.speed, 0);
    } else if (keys['d'] || keys['arrowright']) {
        player.direction = 'right';
        moved = player.move(player.speed, 0);
    }

    if (keys[' ']) {
        player.shoot();
    }
}

// ========================================
// UI 更新
// ========================================

function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = '❤️'.repeat(Math.max(0, lives));
    document.getElementById('level').textContent = currentLevel;
    document.getElementById('enemies').textContent = enemies.filter(e => e.alive).length;
}

// ========================================
// 游戏状态管理
// ========================================

function startGame() {
    score = 0;
    lives = 3;
    currentLevel = 1;
    gameState = 'playing';

    document.getElementById('gameOverlay').classList.add('hidden');
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
    document.getElementById('victoryScreen').classList.add('hidden');

    loadLevel(currentLevel);
}

function nextLevel() {
    currentLevel++;
    if (currentLevel > levels.length) {
        victory();
        return;
    }

    gameState = 'playing';
    document.getElementById('gameOverlay').classList.add('hidden');
    document.getElementById('levelCompleteScreen').classList.add('hidden');
    loadLevel(currentLevel);
}

function gameOver() {
    gameState = 'gameover';
    document.getElementById('finalScore').textContent = `最终得分: ${score}`;
    document.getElementById('gameOverlay').classList.remove('hidden');
    document.getElementById('gameOverScreen').classList.remove('hidden');
}

function victory() {
    gameState = 'victory';
    document.getElementById('victoryScore').textContent = `最终得分: ${score}`;
    document.getElementById('gameOverlay').classList.remove('hidden');
    document.getElementById('victoryScreen').classList.remove('hidden');
}

// ========================================
// 游戏主循环
// ========================================

function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    if (gameState === 'playing') {
        update(deltaTime);
        draw(timestamp);
    } else if (gameState === 'paused') {
        draw(timestamp);
        // 绘制暂停文字
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('⏸ 暂停中', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillText('按 P 键继续', canvas.width / 2, canvas.height / 2 + 50);
    }

    animationId = requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    handleInput();

    // 更新玩家
    if (player) player.update(deltaTime);

    // 更新敌人AI
    for (const enemy of enemies) {
        if (enemy.alive) {
            enemy.update(deltaTime);
            enemy.updateAI(deltaTime);
        }
    }

    // 更新子弹
    for (const bullet of bullets) {
        if (bullet.alive) bullet.update();
    }
    bullets = bullets.filter(b => b.alive);

    // 更新粒子
    for (const particle of particles) {
        particle.update();
    }
    particles = particles.filter(p => p.life > 0);

    // 检查关卡完成
    const aliveEnemies = enemies.filter(e => e.alive).length;
    const spawningEnemies = enemiesRemaining - enemies.length + aliveEnemies;

    if (aliveEnemies === 0 && spawningEnemies <= 0) {
        // 延迟显示关卡完成
        setTimeout(() => {
            if (gameState === 'playing') {
                gameState = 'levelComplete';
                document.getElementById('gameOverlay').classList.remove('hidden');
                document.getElementById('levelCompleteScreen').classList.remove('hidden');
                setTimeout(nextLevel, 2000);
            }
        }, 500);
    }

    updateUI();
}

function draw(time) {
    // 清空画布
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格背景
    ctx.strokeStyle = 'rgba(50, 50, 50, 0.3)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= canvas.width; x += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // 绘制边框
    ctx.strokeStyle = '#e94560';
    ctx.lineWidth = 2;
    ctx.strokeRect(TILE_SIZE, TILE_SIZE, canvas.width - TILE_SIZE * 2, canvas.height - TILE_SIZE * 2);

    // 绘制水
    for (const water of waterTiles) {
        water.draw(time);
    }

    // 绘制砖墙
    for (const wall of walls) {
        wall.draw();
    }

    // 绘制钢墙
    for (const wall of steelWalls) {
        wall.draw();
    }

    // 绘制基地
    if (base) base.draw();

    // 绘制敌人
    for (const enemy of enemies) {
        if (enemy.alive) enemy.draw();
    }

    // 绘制玩家
    if (player && player.alive) player.draw();

    // 绘制子弹
    for (const bullet of bullets) {
        if (bullet.alive) bullet.draw();
    }

    // 绘制草地（覆盖坦克）
    for (const grass of grassTiles) {
        grass.draw();
    }

    // 绘制粒子
    for (const particle of particles) {
        particle.draw();
    }
}

// ========================================
// 事件绑定
// ========================================

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);
document.getElementById('playAgainBtn').addEventListener('click', startGame);

// 初始化
function init() {
    document.getElementById('gameOverlay').classList.remove('hidden');
    document.getElementById('startScreen').classList.remove('hidden');
    lastTime = performance.now();
    gameLoop(lastTime);
}

// 启动游戏
init();
