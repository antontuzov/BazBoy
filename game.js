// Game state variables
let score = 0;
let moves = 10;
let level = 1;
let isAiming = false;
let arrowPower = 0;
let arrowAngle = 0;
let currentArrow = null;
let targets = [];
let obstacles = [];
let enemies = []; // New array for enemies
let gameActive = true;
let powerMeterVisible = false;
let aimingLine = null; // For the blue aiming line

// DOM elements
const gameArea = document.getElementById('gameArea');
const scoreElement = document.getElementById('scoreValue');
const movesElement = document.getElementById('movesValue');
const levelElement = document.getElementById('levelValue');
const messageElement = document.getElementById('message');
const messageText = document.getElementById('messageText');
const continueButton = document.getElementById('continueButton');
const powerMeter = document.getElementById('powerMeter');
const powerFill = document.getElementById('powerFill');

// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
    createBow();
    setupLevel();
    setupEventListeners();
});

// Create the bow graphic on the left side
function createBow() {
    const bowGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    bowGroup.setAttribute('class', 'bow');
    bowGroup.setAttribute('transform', 'translate(100, 300)');
    
    // Create image element for bow
    const bowImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    bowImage.setAttribute('href', 'assets/images/bow.svg');
    bowImage.setAttribute('width', '100');
    bowImage.setAttribute('height', '200');
    bowImage.setAttribute('x', '-50');
    bowImage.setAttribute('y', '0');
    
    bowGroup.appendChild(bowImage);
    
    gameArea.appendChild(bowGroup);
}

// Set up event listeners for aiming
function setupEventListeners() {
    gameArea.addEventListener('mousedown', startAiming);
    gameArea.addEventListener('mousemove', aimBow);
    gameArea.addEventListener('mouseup', loose);
    gameArea.addEventListener('mouseleave', loose);
    
    // Touch events for mobile
    gameArea.addEventListener('touchstart', handleTouchStart, { passive: false });
    gameArea.addEventListener('touchmove', handleTouchMove, { passive: false });
    gameArea.addEventListener('touchend', handleTouchEnd, { passive: false });
    
    // Button event
    continueButton.addEventListener('click', continueGame);
    
    // Prevent context menu on long press
    gameArea.addEventListener('contextmenu', (e) => e.preventDefault());
}

// Handle touch events for mobile devices
function handleTouchStart(e) {
    e.preventDefault();
    if (e.touches.length > 1) return; // Prevent multi-touch
    
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    gameArea.dispatchEvent(mouseEvent);
}

function handleTouchMove(e) {
    e.preventDefault();
    if (e.touches.length > 1) return; // Prevent multi-touch
    
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    gameArea.dispatchEvent(mouseEvent);
}

function handleTouchEnd(e) {
    e.preventDefault();
    const mouseEvent = new MouseEvent('mouseup', {});
    gameArea.dispatchEvent(mouseEvent);
}

// Start aiming when mouse is pressed
function startAiming(e) {
    if (!gameActive) return;
    isAiming = true;
    powerMeter.style.display = 'block';
    
    // Create aiming line
    if (!aimingLine) {
        aimingLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        aimingLine.setAttribute('stroke', '#0000FF'); // Blue color
        aimingLine.setAttribute('stroke-width', '3');
        aimingLine.setAttribute('stroke-dasharray', '5,5');
        gameArea.appendChild(aimingLine);
    }
    
    aimBow(e);
}

// Rotate the bow based on mouse position
function aimBow(e) {
    if (!isAiming || !gameActive) return;
    
    const bow = document.querySelector('.bow');
    const bowRect = bow.getBoundingClientRect();
    const bowX = bowRect.left + bowRect.width / 2;
    const bowY = bowRect.top + bowRect.height / 2;
    
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    
    // Calculate angle between bow and mouse
    const deltaX = mouseX - bowX;
    const deltaY = mouseY - bowY;
    arrowAngle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
    
    // Limit angle to prevent aiming backwards
    if (arrowAngle > 90) arrowAngle = 90;
    if (arrowAngle < -90) arrowAngle = -90;
    
    // Calculate power based on distance from bow (more sensitive for mobile)
    const distance = Math.min(Math.sqrt(deltaX * deltaX + deltaY * deltaY) / 8, 50);
    arrowPower = Math.min(distance, 30);
    
    // Update power meter
    const powerPercentage = (arrowPower / 30) * 100;
    powerFill.style.width = `${powerPercentage}%`;
    
    // Rotate the bow
    bow.setAttribute('transform', `translate(100, 300) rotate(${arrowAngle})`);
    
    // Update aiming line
    if (aimingLine) {
        aimingLine.setAttribute('x1', bowX);
        aimingLine.setAttribute('y1', bowY);
        aimingLine.setAttribute('x2', mouseX);
        aimingLine.setAttribute('y2', mouseY);
    }
}

// Release the arrow
function loose(e) {
    if (!isAiming || !gameActive) return;
    isAiming = false;
    powerMeter.style.display = 'none';
    
    // Remove aiming line
    if (aimingLine && aimingLine.parentNode) {
        aimingLine.parentNode.removeChild(aimingLine);
        aimingLine = null;
    }
    
    // Decrement moves
    moves--;
    movesElement.textContent = moves;
    
    // Create and launch arrow
    createArrow();
    
    // Reset bow
    const bow = document.querySelector('.bow');
    bow.setAttribute('transform', 'translate(100, 300) rotate(0)');
    
    // Check if game over
    if (moves <= 0 && targets.length > 0) {
        setTimeout(() => {
            if (targets.length > 0) {
                showMessage('Game Over! Try Again', true);
            }
        }, 1000);
    }
}

// Create an arrow and animate it
function createArrow() {
    if (currentArrow) {
        currentArrow.remove();
    }
    
    const bow = document.querySelector('.bow');
    const bowPosition = bow.getBoundingClientRect();
    const startX = bowPosition.left + bowPosition.width / 2;
    const startY = bowPosition.top + bowPosition.height / 2;
    
    // Create arrow element using SVG image
    const arrowImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    arrowImage.setAttribute('href', 'assets/images/arrow.svg');
    arrowImage.setAttribute('width', '50');
    arrowImage.setAttribute('height', '10');
    arrowImage.setAttribute('x', '0');
    arrowImage.setAttribute('y', '-5');
    
    const arrowGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arrowGroup.appendChild(arrowImage);
    arrowGroup.setAttribute('transform', `translate(${startX}, ${startY}) rotate(${arrowAngle})`);
    arrowGroup.setAttribute('class', 'arrow');
    
    gameArea.appendChild(arrowGroup);
    currentArrow = arrowGroup;
    
    // Animate the arrow using GSAP
    animateArrow(arrowGroup, startX, startY, arrowAngle, arrowPower);
}

// Animate arrow with physics-based trajectory
function animateArrow(arrowGroup, startX, startY, angle, power) {
    // Convert angle to radians
    const angleRad = angle * Math.PI / 180;
    
    // Physics constants
    const velocity = power * 6;
    const gravity = 0.5;
    
    // Initial velocity components
    const vx = velocity * Math.cos(angleRad);
    const vy = velocity * Math.sin(angleRad);
    
    // Animation variables
    let x = 0;
    let y = 0;
    let velocityY = vy;
    
    // Use requestAnimationFrame for smooth animation
    function update() {
        if (!gameActive) return;
        
        // Update position
        x += vx * 0.1;
        y += velocityY * 0.1;
        velocityY += gravity;
        
        // Apply transformation
        arrowGroup.setAttribute('transform', `translate(${startX + x}, ${startY + y}) rotate(${angle})`);
        
        // Check for collisions
        if (checkCollisions(startX + x, startY + y)) {
            return; // Stop animation if collided
        }
        
        // Check if arrow is out of bounds
        if (startY + y > window.innerHeight + 100 || startX + x > window.innerWidth + 100 || startX + x < -100) {
            return;
        }
        
        // Continue animation
        requestAnimationFrame(update);
    }
    
    // Start animation
    requestAnimationFrame(update);
}

// Check for collisions with obstacles, enemies, or targets
function checkCollisions(x, y) {
    // Check enemy collisions
    for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        const rect = enemy.getBoundingClientRect();
        if (x > rect.left && x < rect.right && y > rect.top && y < rect.bottom) {
            // Arrow hit enemy
            destroyEnemy(i, x, y);
            destroyArrow(x, y);
            return true;
        }
    }
    
    // Check obstacle collisions
    for (let i = 0; i < obstacles.length; i++) {
        const obstacle = obstacles[i];
        const rect = obstacle.getBoundingClientRect();
        if (x > rect.left && x < rect.right && y > rect.top && y < rect.bottom) {
            // Arrow hit obstacle - destroy both the obstacle and the arrow
            destroyObstacle(i, x, y);
            return true;
        }
    }
    
    // Check target collisions
    for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        const rect = target.getBoundingClientRect();
        if (x > rect.left && x < rect.right && y > rect.top && y < rect.bottom) {
            // Arrow hit target
            targetHit(i, x, y);
            return true;
        }
    }
    
    return false;
}

// Destroy enemy when hit by arrow
function destroyEnemy(enemyIndex, x, y) {
    const enemy = enemies[enemyIndex];
    
    // Create explosion effect
    createEnemyExplosion(x, y);
    
    // Animate destruction
    gsap.to(enemy, {
        scale: 1.5,
        opacity: 0,
        duration: 0.4,
        onComplete: () => {
            if (enemy.parentNode) {
                enemy.parentNode.removeChild(enemy);
            }
        }
    });
    
    // Remove enemy from array
    enemies.splice(enemyIndex, 1);
    
    // Increase score for hitting enemy
    score += 50;
    scoreElement.textContent = score;
    
    // Visual feedback for score
    gsap.to(document.getElementById('score'), {
        scale: 1.2,
        duration: 0.2,
        yoyo: true,
        repeat: 1
    });
}

// Create explosion effect for enemy destruction
function createEnemyExplosion(x, y) {
    // Create enemy destruction particles
    for (let i = 0; i < 10; i++) {
        const particle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        particle.setAttribute('cx', x);
        particle.setAttribute('cy', y);
        particle.setAttribute('r', Math.random() * 4 + 2);
        particle.setAttribute('fill', ['#000000', '#8B0000', '#006400'][Math.floor(Math.random() * 3)]);
        
        gameArea.appendChild(particle);
        
        // Animate particle
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 30 + 20;
        const targetX = x + Math.cos(angle) * distance;
        const targetY = y + Math.sin(angle) * distance;
        
        gsap.to(particle, {
            cx: targetX,
            cy: targetY,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out",
            onComplete: () => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }
        });
    }
}

// Create explosion effect for obstacle destruction
function createObstacleExplosion(x, y) {
    // Create obstacle destruction particles
    for (let i = 0; i < 8; i++) {
        const particle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        particle.setAttribute('cx', x);
        particle.setAttribute('cy', y);
        particle.setAttribute('r', Math.random() * 4 + 2);
        particle.setAttribute('fill', ['#8B4513', '#5D2906', '#A0522D'][Math.floor(Math.random() * 3)]);
        
        gameArea.appendChild(particle);
        
        // Animate particle
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 30 + 20;
        const targetX = x + Math.cos(angle) * distance;
        const targetY = y + Math.sin(angle) * distance;
        
        gsap.to(particle, {
            cx: targetX,
            cy: targetY,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out",
            onComplete: () => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }
        });
    }
}

// Destroy obstacle with animation when hit by arrow
function destroyObstacle(obstacleIndex, x, y) {
    const obstacle = obstacles[obstacleIndex];
    
    // Create explosion effect for obstacle destruction
    createObstacleExplosion(x, y);
    
    // Animate destruction
    gsap.to(obstacle, {
        scale: 1.2,
        opacity: 0,
        duration: 0.4,
        onComplete: () => {
            if (obstacle.parentNode) {
                obstacle.parentNode.removeChild(obstacle);
            }
        }
    });
    
    // Remove obstacle from array
    obstacles.splice(obstacleIndex, 1);
    
    // Destroy the arrow as well when it hits any platform
    destroyArrow(x, y);
}

// Destroy arrow when it hits an obstacle
function destroyArrow(x, y) {
    if (currentArrow) {
        // Create explosion effect for arrow destruction
        createArrowExplosion(x, y);
        
        // Animate arrow destruction
        gsap.to(currentArrow, {
            scale: 1.5,
            opacity: 0,
            duration: 0.3,
            onComplete: () => {
                if (currentArrow && currentArrow.parentNode) {
                    currentArrow.parentNode.removeChild(currentArrow);
                    currentArrow = null;
                }
            }
        });
    }
}

// Create explosion effect for arrow destruction
function createArrowExplosion(x, y) {
    // Create arrow destruction particles
    for (let i = 0; i < 6; i++) {
        const particle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        particle.setAttribute('cx', x);
        particle.setAttribute('cy', y);
        particle.setAttribute('r', Math.random() * 3 + 1);
        particle.setAttribute('fill', ['#000000', '#333333', '#666666'][Math.floor(Math.random() * 3)]);
        
        gameArea.appendChild(particle);
        
        // Animate particle
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 20 + 10;
        const targetX = x + Math.cos(angle) * distance;
        const targetY = y + Math.sin(angle) * distance;
        
        gsap.to(particle, {
            cx: targetX,
            cy: targetY,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
            onComplete: () => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }
        });
    }
}

// Create hit effect at target point
function createHitEffect(x, y) {
    // Create hit particles
    for (let i = 0; i < 12; i++) {
        const particle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        particle.setAttribute('cx', x);
        particle.setAttribute('cy', y);
        particle.setAttribute('r', Math.random() * 4 + 1);
        particle.setAttribute('fill', ['#FFD700', '#FFA500', '#FF4500'][Math.floor(Math.random() * 3)]);
        
        gameArea.appendChild(particle);
        
        // Animate particle
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 40 + 20;
        const targetX = x + Math.cos(angle) * distance;
        const targetY = y + Math.sin(angle) * distance;
        
        gsap.to(particle, {
            cx: targetX,
            cy: targetY,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            onComplete: () => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }
        });
    }
}

// Handle target hit
function targetHit(targetIndex, x, y) {
    const target = targets[targetIndex];
    
    // Add visual effect for hitting target
    gsap.to(target, {
        scale: 1.5,
        opacity: 0,
        duration: 0.5,
        onComplete: () => {
            if (target.parentNode) {
                target.parentNode.removeChild(target);
            }
        }
    });
    
    // Create hit effect
    createHitEffect(x, y);
    
    // Remove target from array
    targets.splice(targetIndex, 1);
    
    // Increase score
    score += 100;
    scoreElement.textContent = score;
    
    // Visual feedback for score
    gsap.to(document.getElementById('score'), {
        scale: 1.2,
        duration: 0.2,
        yoyo: true,
        repeat: 1
    });
    
    // Check if level complete
    if (targets.length === 0) {
        if (level < 15) {
            setTimeout(() => {
                showMessage(`Level ${level} Complete!`, false);
            }, 500);
        } else {
            setTimeout(() => {
                showMessage('You Win! Game Complete', true);
            }, 500);
        }
    }
}

// Set up level with targets, obstacles, and enemies
function setupLevel() {
    // Clear existing targets, obstacles, and enemies
    targets.forEach(target => {
        if (target.parentNode) {
            target.parentNode.removeChild(target);
        }
    });
    obstacles.forEach(obstacle => {
        if (obstacle.parentNode) {
            obstacle.parentNode.removeChild(obstacle);
        }
    });
    enemies.forEach(enemy => {
        if (enemy.parentNode) {
            enemy.parentNode.removeChild(enemy);
        }
    });
    targets = [];
    obstacles = [];
    enemies = [];
    
    // Set moves based on level with rewards
    setMovesForLevel();
    levelElement.textContent = level;
    
    // Create level-specific elements
    switch (level) {
        case 1:
            createLevel1();
            break;
        case 2:
            createLevel2();
            break;
        case 3:
            createLevel3();
            break;
        case 4:
            createLevel4();
            break;
        case 5:
            createLevel5();
            break;
        case 6:
            createLevel6();
            break;
        case 7:
            createLevel7();
            break;
        case 8:
            createLevel8();
            break;
        case 9:
            createLevel9();
            break;
        case 10:
            createLevel10();
            break;
        case 11:
            createLevel11();
            break;
        case 12:
            createLevel12();
            break;
        case 13:
            createLevel13();
            break;
        case 14:
            createLevel14();
            break;
        case 15:
            createLevel15();
            break;
        default:
            createLevel1();
    }
    
    gameActive = true;
}

// Set moves based on level with rewards
function setMovesForLevel() {
    // Base moves for each level
    const baseMoves = [10, 12, 15, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40, 42, 45];
    
    // Reward system: every 3 levels, add bonus arrows
    const bonusArrows = Math.floor((level - 1) / 3) * 3;
    
    moves = baseMoves[Math.min(level - 1, baseMoves.length - 1)] + bonusArrows;
    movesElement.textContent = moves;
}

// Level 1: Single target, few obstacles
function createLevel1() {
    showMessage('Level 1: Hit the target!', false);
    
    // Create target (positioned better for mobile)
    createTarget(window.innerWidth - 200, 200);
    
    // Create obstacles (positioned better for mobile)
    createObstacle(400, 250, 100, 20);
    createObstacle(550, 350, 100, 20);
}

// Level 2: Multiple targets, more obstacles
function createLevel2() {
    showMessage('Level 2: Hit all targets!', false);
    
    // Create targets (positioned better for mobile)
    createTarget(window.innerWidth - 250, 150);
    createTarget(window.innerWidth - 150, 300);
    
    // Create obstacles (positioned better for mobile)
    createObstacle(300, 200, 80, 20);
    createObstacle(450, 300, 80, 20);
    createObstacle(600, 400, 80, 20);
    createCircleObstacle(500, 150, 30);
}

// Level 3: Complex arrangement
function createLevel3() {
    showMessage('Level 3: Final Challenge!', false);
    
    // Create targets (positioned better for mobile)
    createTarget(window.innerWidth - 300, 100);
    createTarget(window.innerWidth - 150, 250);
    createTarget(window.innerWidth - 250, 400);
    
    // Create obstacles (positioned better for mobile)
    createObstacle(250, 150, 100, 20);
    createObstacle(400, 250, 100, 20);
    createObstacle(550, 350, 100, 20);
    createCircleObstacle(350, 100, 40);
    createCircleObstacle(500, 200, 40);
}

// Level 4: Advanced obstacles and first enemies
function createLevel4() {
    showMessage('Level 4: Enemies Appear!', false);
    
    // Create targets
    createTarget(window.innerWidth - 300, 150);
    createTarget(window.innerWidth - 200, 300);
    createTarget(window.innerWidth - 250, 450);
    
    // Create obstacles
    createObstacle(200, 200, 120, 20);
    createObstacle(350, 300, 120, 20);
    createObstacle(window.innerWidth - 400, 400, 120, 20);
    createCircleObstacle(300, 100, 50);
    createCircleObstacle(450, 200, 50);
    createCircleObstacle(window.innerWidth - 300, 100, 50);
    
    // Add enemies (starting from level 4)
    createEnemy(500, 150, 1); // Ninja 1
    createEnemy(600, 300, 2); // Ninja 2
    
    // Add platforms
    createDestructiblePlatform(400, 150, 80, 15);
    createDestructiblePlatform(window.innerWidth - 350, 250, 80, 15);
}

// Level 5: More enemies
function createLevel5() {
    showMessage('Level 5: Ninja Army!', false);
    
    // Create targets
    createTarget(window.innerWidth - 350, 100);
    createTarget(window.innerWidth - 250, 200);
    createTarget(window.innerWidth - 150, 300);
    createTarget(window.innerWidth - 300, 400);
    createTarget(window.innerWidth - 200, 500);
    
    // Create obstacles
    createObstacle(150, 150, 100, 20);
    createObstacle(300, 250, 100, 20);
    createObstacle(450, 350, 100, 20);
    createObstacle(window.innerWidth - 300, 450, 100, 20);
    
    // Create circle obstacles
    createCircleObstacle(250, 100, 40);
    createCircleObstacle(400, 200, 40);
    createCircleObstacle(window.innerWidth - 350, 150, 40);
    createCircleObstacle(window.innerWidth - 200, 250, 40);
    
    // Add enemies
    createEnemy(500, 150, 1); // Ninja 1
    createEnemy(600, 250, 2); // Ninja 2
    createEnemy(550, 350, 3); // Ninja 3
    
    // Add platforms
    createDestructiblePlatform(200, 300, 90, 15);
    createDestructiblePlatform(350, 400, 90, 15);
    createDestructiblePlatform(window.innerWidth - 300, 500, 90, 15);
}

// Level 6: Double targets
function createLevel6() {
    showMessage('Level 6: Double Targets!', false);
    
    // Create targets
    createTarget(window.innerWidth - 300, 150);
    createTarget(window.innerWidth - 200, 150);
    createTarget(window.innerWidth - 300, 300);
    createTarget(window.innerWidth - 200, 300);
    
    // Create obstacles
    createObstacle(200, 200, 100, 20);
    createObstacle(400, 250, 100, 20);
    createObstacle(500, 350, 100, 20);
    createCircleObstacle(300, 100, 40);
    createCircleObstacle(450, 200, 40);
    createDestructiblePlatform(350, 400, 100, 20);
    
    // Add enemies
    createEnemy(550, 150, 1);
    createEnemy(650, 250, 2);
    createEnemy(550, 350, 3);
}

// Level 7: Triple targets
function createLevel7() {
    showMessage('Level 7: Triple Targets!', false);
    
    // Create targets
    createTarget(window.innerWidth - 350, 100);
    createTarget(window.innerWidth - 250, 100);
    createTarget(window.innerWidth - 150, 100);
    createTarget(window.innerWidth - 350, 250);
    createTarget(window.innerWidth - 250, 250);
    createTarget(window.innerWidth - 150, 250);
    
    // Create obstacles
    createObstacle(200, 150, 100, 20);
    createObstacle(300, 300, 100, 20);
    createObstacle(400, 400, 100, 20);
    createCircleObstacle(250, 200, 30);
    createCircleObstacle(350, 350, 30);
    createCircleObstacle(450, 150, 30);
    createDestructiblePlatform(250, 450, 100, 20);
    createDestructiblePlatform(450, 450, 100, 20);
    
    // Add enemies
    createEnemy(500, 150, 1);
    createEnemy(600, 200, 2);
    createEnemy(500, 250, 3);
    createEnemy(600, 300, 1);
}

// Level 8: Narrow passage
function createLevel8() {
    showMessage('Level 8: Narrow Passage!', false);
    
    // Create targets
    createTarget(window.innerWidth - 200, 150);
    createTarget(window.innerWidth - 200, 300);
    createTarget(window.innerWidth - 200, 450);
    
    // Create obstacles to form narrow passage
    createObstacle(250, 100, 300, 20);
    createObstacle(250, 200, 300, 20);
    createObstacle(250, 300, 300, 20);
    createObstacle(250, 400, 300, 20);
    createObstacle(250, 500, 300, 20);
    
    // Create gaps in the passage
    createDestructiblePlatform(400, 150, 50, 20);
    createDestructiblePlatform(450, 250, 50, 20);
    createDestructiblePlatform(400, 350, 50, 20);
    createDestructiblePlatform(450, 450, 50, 20);
    
    // Add enemies
    createEnemy(550, 200, 1);
    createEnemy(550, 400, 2);
}

// Level 9: Circular maze
function createLevel9() {
    showMessage('Level 9: Circular Maze!', false);
    
    // Create targets
    createTarget(window.innerWidth - 250, 150);
    createTarget(window.innerWidth - 150, 250);
    createTarget(window.innerWidth - 250, 350);
    
    // Create circular obstacles to form maze
    createCircleObstacle(300, 150, 50);
    createCircleObstacle(400, 250, 50);
    createCircleObstacle(300, 350, 50);
    createCircleObstacle(500, 150, 50);
    createCircleObstacle(600, 250, 50);
    createCircleObstacle(500, 350, 50);
    
    // Create destructible platforms
    createDestructiblePlatform(350, 200, 50, 20);
    createDestructiblePlatform(450, 300, 50, 20);
    createDestructiblePlatform(550, 200, 50, 20);
    
    // Add enemies
    createEnemy(500, 100, 1);
    createEnemy(600, 200, 2);
    createEnemy(500, 300, 3);
}

// Level 10: Pyramid challenge
function createLevel10() {
    showMessage('Level 10: Pyramid Challenge!', false);
    
    // Create targets in pyramid formation
    createTarget(window.innerWidth - 300, 100);
    createTarget(window.innerWidth - 350, 200);
    createTarget(window.innerWidth - 250, 200);
    createTarget(window.innerWidth - 400, 300);
    createTarget(window.innerWidth - 300, 300);
    createTarget(window.innerWidth - 200, 300);
    
    // Create obstacles in pyramid formation
    createObstacle(200, 150, 100, 20);
    createObstacle(150, 250, 100, 20);
    createObstacle(250, 250, 100, 20);
    createObstacle(100, 350, 100, 20);
    createObstacle(200, 350, 100, 20);
    createObstacle(300, 350, 100, 20);
    
    // Create destructible platforms
    createDestructiblePlatform(350, 150, 80, 20);
    createDestructiblePlatform(450, 250, 80, 20);
    
    // Add enemies
    createEnemy(500, 150, 1);
    createEnemy(600, 200, 2);
    createEnemy(500, 250, 3);
    createEnemy(600, 300, 1);
}

// Level 11: Zigzag path
function createLevel11() {
    showMessage('Level 11: Zigzag Path!', false);
    
    // Create targets
    createTarget(window.innerWidth - 200, 100);
    createTarget(window.innerWidth - 300, 200);
    createTarget(window.innerWidth - 200, 300);
    createTarget(window.innerWidth - 300, 400);
    createTarget(window.innerWidth - 200, 500);
    
    // Create zigzag obstacles
    createObstacle(250, 150, 150, 20);
    createObstacle(350, 250, 150, 20);
    createObstacle(250, 350, 150, 20);
    createObstacle(350, 450, 150, 20);
    
    // Create destructible platforms
    createDestructiblePlatform(300, 200, 50, 20);
    createDestructiblePlatform(400, 300, 50, 20);
    createDestructiblePlatform(300, 400, 50, 20);
    
    // Add enemies
    createEnemy(500, 150, 1);
    createEnemy(600, 250, 2);
    createEnemy(500, 350, 3);
    createEnemy(600, 450, 1);
}

// Level 12: Target cluster
function createLevel12() {
    showMessage('Level 12: Target Cluster!', false);
    
    // Create clustered targets
    createTarget(window.innerWidth - 250, 150);
    createTarget(window.innerWidth - 200, 150);
    createTarget(window.innerWidth - 150, 150);
    createTarget(window.innerWidth - 250, 200);
    createTarget(window.innerWidth - 200, 200);
    createTarget(window.innerWidth - 150, 200);
    createTarget(window.innerWidth - 250, 250);
    createTarget(window.innerWidth - 200, 250);
    createTarget(window.innerWidth - 150, 250);
    
    // Create obstacles around cluster
    createObstacle(200, 100, 200, 20);
    createObstacle(200, 300, 200, 20);
    createObstacle(150, 150, 20, 100);
    createObstacle(420, 150, 20, 100);
    
    // Create destructible platforms
    createDestructiblePlatform(300, 350, 100, 20);
    createDestructiblePlatform(450, 350, 100, 20);
    
    // Add enemies
    createEnemy(500, 150, 1);
    createEnemy(600, 200, 2);
    createEnemy(500, 250, 3);
    createEnemy(600, 300, 1);
    createEnemy(500, 350, 2);
}

// Level 13: Moving obstacles
function createLevel13() {
    showMessage('Level 13: Moving Obstacles!', false);
    
    // Create targets
    createTarget(window.innerWidth - 250, 150);
    createTarget(window.innerWidth - 150, 300);
    createTarget(window.innerWidth - 250, 450);
    
    // Create static obstacles
    createObstacle(200, 100, 100, 20);
    createObstacle(400, 200, 100, 20);
    createObstacle(200, 400, 100, 20);
    
    // Create circle obstacles
    createCircleObstacle(300, 150, 40);
    createCircleObstacle(500, 300, 40);
    createCircleObstacle(300, 450, 40);
    
    // Create destructible platforms
    createDestructiblePlatform(350, 250, 80, 20);
    createDestructiblePlatform(450, 350, 80, 20);
    
    // Add enemies
    createEnemy(500, 100, 1);
    createEnemy(600, 150, 2);
    createEnemy(500, 200, 3);
    createEnemy(600, 250, 1);
    createEnemy(500, 300, 2);
    createEnemy(600, 350, 3);
}

// Level 14: Extreme challenge
function createLevel14() {
    showMessage('Level 14: Extreme Challenge!', false);
    
    // Create targets
    createTarget(window.innerWidth - 350, 100);
    createTarget(window.innerWidth - 250, 100);
    createTarget(window.innerWidth - 150, 100);
    createTarget(window.innerWidth - 350, 250);
    createTarget(window.innerWidth - 250, 250);
    createTarget(window.innerWidth - 150, 250);
    createTarget(window.innerWidth - 350, 400);
    createTarget(window.innerWidth - 250, 400);
    createTarget(window.innerWidth - 150, 400);
    
    // Create many obstacles
    createObstacle(150, 150, 80, 20);
    createObstacle(250, 150, 80, 20);
    createObstacle(150, 300, 80, 20);
    createObstacle(250, 300, 80, 20);
    createObstacle(150, 450, 80, 20);
    createObstacle(250, 450, 80, 20);
    
    // Create circle obstacles
    createCircleObstacle(350, 150, 30);
    createCircleObstacle(450, 150, 30);
    createCircleObstacle(350, 300, 30);
    createCircleObstacle(450, 300, 30);
    createCircleObstacle(350, 450, 30);
    createCircleObstacle(450, 450, 30);
    
    // Create destructible platforms
    createDestructiblePlatform(200, 200, 60, 20);
    createDestructiblePlatform(300, 200, 60, 20);
    createDestructiblePlatform(400, 200, 60, 20);
    createDestructiblePlatform(200, 350, 60, 20);
    createDestructiblePlatform(300, 350, 60, 20);
    createDestructiblePlatform(400, 350, 60, 20);
    
    // Add enemies
    createEnemy(500, 100, 1);
    createEnemy(600, 100, 2);
    createEnemy(500, 150, 3);
    createEnemy(600, 150, 1);
    createEnemy(500, 200, 2);
    createEnemy(600, 200, 3);
    createEnemy(500, 250, 1);
    createEnemy(600, 250, 2);
}

// Level 15: Final boss
function createLevel15() {
    showMessage('Level 15: Final Boss!', false);
    
    // Create targets in a special formation
    createTarget(window.innerWidth - 400, 100);
    createTarget(window.innerWidth - 300, 100);
    createTarget(window.innerWidth - 200, 100);
    createTarget(window.innerWidth - 100, 100);
    createTarget(window.innerWidth - 400, 250);
    createTarget(window.innerWidth - 300, 250);
    createTarget(window.innerWidth - 200, 250);
    createTarget(window.innerWidth - 100, 250);
    createTarget(window.innerWidth - 400, 400);
    createTarget(window.innerWidth - 300, 400);
    createTarget(window.innerWidth - 200, 400);
    createTarget(window.innerWidth - 100, 400);
    
    // Create complex obstacle arrangement
    createObstacle(100, 150, 150, 20);
    createObstacle(100, 300, 150, 20);
    createObstacle(100, 450, 150, 20);
    createObstacle(300, 150, 150, 20);
    createObstacle(300, 300, 150, 20);
    createObstacle(300, 450, 150, 20);
    
    // Create circle obstacles
    createCircleObstacle(200, 100, 30);
    createCircleObstacle(400, 100, 30);
    createCircleObstacle(200, 250, 30);
    createCircleObstacle(400, 250, 30);
    createCircleObstacle(200, 400, 30);
    createCircleObstacle(400, 400, 30);
    
    // Create many destructible platforms
    createDestructiblePlatform(150, 200, 70, 20);
    createDestructiblePlatform(250, 200, 70, 20);
    createDestructiblePlatform(350, 200, 70, 20);
    createDestructiblePlatform(150, 350, 70, 20);
    createDestructiblePlatform(250, 350, 70, 20);
    createDestructiblePlatform(350, 350, 70, 20);
    createDestructiblePlatform(450, 200, 70, 20);
    createDestructiblePlatform(450, 350, 70, 20);
    
    // Add many enemies for final challenge
    createEnemy(500, 100, 1);
    createEnemy(600, 100, 2);
    createEnemy(500, 150, 3);
    createEnemy(600, 150, 1);
    createEnemy(500, 200, 2);
    createEnemy(600, 200, 3);
    createEnemy(500, 250, 1);
    createEnemy(600, 250, 2);
    createEnemy(500, 300, 3);
    createEnemy(600, 300, 1);
    createEnemy(500, 350, 2);
    createEnemy(600, 350, 3);
}

// Create a target at specified position
function createTarget(x, y) {
    const targetGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    targetGroup.setAttribute('class', 'target');
    targetGroup.setAttribute('transform', `translate(${x}, ${y})`);
    
    // Create image element for target
    const targetImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    targetImage.setAttribute('href', 'assets/images/target.svg');
    targetImage.setAttribute('width', '80');
    targetImage.setAttribute('height', '80');
    targetImage.setAttribute('x', '-40');
    targetImage.setAttribute('y', '-40');
    
    targetGroup.appendChild(targetImage);
    
    gameArea.appendChild(targetGroup);
    targets.push(targetGroup);
}

// Create a rectangular obstacle
function createObstacle(x, y, width, height) {
    const obstacle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    obstacle.setAttribute('x', x);
    obstacle.setAttribute('y', y);
    obstacle.setAttribute('width', width);
    obstacle.setAttribute('height', height);
    obstacle.setAttribute('class', 'obstacle');
    obstacle.setAttribute('rx', '5'); // Rounded corners
    
    // Add wood texture
    obstacle.setAttribute('fill', '#8B4513');
    obstacle.setAttribute('stroke', '#5D2906');
    obstacle.setAttribute('stroke-width', '2');
    obstacle.setAttribute('data-destructible', 'true'); // Mark as destructible
    
    gameArea.appendChild(obstacle);
    obstacles.push(obstacle);
}

// Create a circular obstacle
function createCircleObstacle(x, y, radius) {
    const obstacle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    obstacle.setAttribute('cx', x);
    obstacle.setAttribute('cy', y);
    obstacle.setAttribute('r', radius);
    obstacle.setAttribute('class', 'obstacle');
    
    // Add wood texture
    obstacle.setAttribute('fill', '#8B4513');
    obstacle.setAttribute('stroke', '#5D2906');
    obstacle.setAttribute('stroke-width', '2');
    obstacle.setAttribute('data-destructible', 'true'); // Mark as destructible
    
    gameArea.appendChild(obstacle);
    obstacles.push(obstacle);
}

// Create a destructible platform (now the same as regular obstacles)
function createDestructiblePlatform(x, y, width, height) {
    // All platforms are now destructible, so this is the same as createObstacle
    const platform = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    platform.setAttribute('x', x);
    platform.setAttribute('y', y);
    platform.setAttribute('width', width);
    platform.setAttribute('height', height);
    platform.setAttribute('class', 'obstacle');
    platform.setAttribute('rx', '3');
    
    // Same color as regular obstacles
    platform.setAttribute('fill', '#8B4513');
    platform.setAttribute('stroke', '#5D2906');
    platform.setAttribute('stroke-width', '2');
    platform.setAttribute('data-destructible', 'true'); // Mark as destructible
    
    gameArea.appendChild(platform);
    obstacles.push(platform);
}

// Create an enemy (Ninja) at specified position
function createEnemy(x, y, type) {
    const enemyGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    enemyGroup.setAttribute('class', 'enemy');
    enemyGroup.setAttribute('transform', `translate(${x}, ${y})`);
    
    // Select enemy SVG based on type
    let enemyImageSrc = 'assets/images/ninja1.svg';
    switch (type) {
        case 1:
            enemyImageSrc = 'assets/images/ninja1.svg';
            break;
        case 2:
            enemyImageSrc = 'assets/images/ninja2.svg';
            break;
        case 3:
            enemyImageSrc = 'assets/images/ninja3.svg';
            break;
        default:
            enemyImageSrc = 'assets/images/ninja1.svg';
    }
    
    // Create image element for enemy
    const enemyImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    enemyImage.setAttribute('href', enemyImageSrc);
    enemyImage.setAttribute('width', '60');
    enemyImage.setAttribute('height', '80');
    enemyImage.setAttribute('x', '-30');
    enemyImage.setAttribute('y', '-40');
    
    enemyGroup.appendChild(enemyImage);
    
    gameArea.appendChild(enemyGroup);
    enemies.push(enemyGroup);
    
    // Add simple animation to make enemy more lively
    gsap.to(enemyGroup, {
        y: -10,
        duration: 1,
        yoyo: true,
        repeat: -1,
        ease: "power1.inOut"
    });
}

// Show message on screen
function showMessage(text, isGameOver) {
    messageText.textContent = text;
    continueButton.style.display = isGameOver ? 'block' : 'block'; // Always show continue button
    messageElement.style.display = 'block';
    
    // Add animation
    gsap.fromTo(messageElement, 
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" }
    );
    
    // For level start messages, auto-hide after 2 seconds
    if (!isGameOver && (text.includes('Level') || text.includes('Challenge') || text.includes('Targets') || text.includes('Enemies'))) {
        setTimeout(() => {
            if (messageElement.style.display === 'block') {
                messageElement.style.display = 'none';
            }
        }, 2000);
    }
}

// Continue to next level or restart game
function continueGame() {
    messageElement.style.display = 'none';
    
    // Check if we're progressing to next level or restarting
    if (targets.length === 0) {
        // Level complete
        if (level < 15) {
            level++;
            setupLevel();
        } else {
            // Game complete - restart
            resetGame();
        }
    } else {
        // Game over or continue clicked during gameplay
        // Just hide the message, don't restart
        // The game continues normally
    }
}

// Reset game to initial state
function resetGame() {
    score = 0;
    moves = 10;
    level = 1;
    scoreElement.textContent = score;
    movesElement.textContent = moves;
    levelElement.textContent = level;
    
    // Remove all arrows
    const arrows = document.querySelectorAll('.arrow');
    arrows.forEach(arrow => {
        if (arrow.parentNode) {
            arrow.parentNode.removeChild(arrow);
        }
    });
    
    setupLevel();
}

// Optimize for Telegram Mini App
function optimizeForTelegram() {
    // Check if we're in Telegram
    if (window.Telegram && window.Telegram.WebApp) {
        // Expand to full screen
        window.Telegram.WebApp.expand();
        
        // Set background color
        window.Telegram.WebApp.setBackgroundColor('#87CEEB');
        
        // Set header color
        window.Telegram.WebApp.setHeaderColor('#87CEEB');
        
        // Hide the main button if it exists
        if (window.Telegram.WebApp.MainButton) {
            window.Telegram.WebApp.MainButton.hide();
        }
    }
}

// Call Telegram optimization when page loads
document.addEventListener('DOMContentLoaded', optimizeForTelegram);

// Handle window resize for responsive positioning
window.addEventListener('resize', () => {
    // Re-position elements based on new window size
    repositionElements();
});

// Reposition all elements based on current window size
function repositionElements() {
    // Re-position targets
    if (targets.length > 0) {
        switch(level) {
            case 1:
                if (targets[0]) targets[0].setAttribute('transform', `translate(${window.innerWidth - 200}, 200)`);
                break;
            case 2:
                if (targets[0]) targets[0].setAttribute('transform', `translate(${window.innerWidth - 250}, 150)`);
                if (targets[1]) targets[1].setAttribute('transform', `translate(${window.innerWidth - 150}, 300)`);
                break;
            case 3:
                if (targets[0]) targets[0].setAttribute('transform', `translate(${window.innerWidth - 300}, 100)`);
                if (targets[1]) targets[1].setAttribute('transform', `translate(${window.innerWidth - 150}, 250)`);
                if (targets[2]) targets[2].setAttribute('transform', `translate(${window.innerWidth - 250}, 400)`);
                break;
            case 4:
                if (targets[0]) targets[0].setAttribute('transform', `translate(${window.innerWidth - 300}, 150)`);
                if (targets[1]) targets[1].setAttribute('transform', `translate(${window.innerWidth - 200}, 300)`);
                if (targets[2]) targets[2].setAttribute('transform', `translate(${window.innerWidth - 250}, 450)`);
                break;
            case 5:
                if (targets[0]) targets[0].setAttribute('transform', `translate(${window.innerWidth - 350}, 100)`);
                if (targets[1]) targets[1].setAttribute('transform', `translate(${window.innerWidth - 250}, 200)`);
                if (targets[2]) targets[2].setAttribute('transform', `translate(${window.innerWidth - 150}, 300)`);
                if (targets[3]) targets[3].setAttribute('transform', `translate(${window.innerWidth - 300}, 400)`);
                if (targets[4]) targets[4].setAttribute('transform', `translate(${window.innerWidth - 200}, 500)`);
                break;
        }
    }
    
    // Re-position some obstacles for better mobile experience
    // Note: For simplicity in this example, we're only repositioning specific obstacles
    // In a full implementation, you might want to reposition all obstacles
}