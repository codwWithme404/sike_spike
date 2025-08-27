 // Game variables
        const canvas = document.getElementById('game-canvas');
        const ctx = canvas.getContext('2d');
        const scoreDisplay = document.getElementById('score-display');
        const startScreen = document.getElementById('start-screen');
        const gameOverScreen = document.getElementById('game-over-screen');
        const finalScoreDisplay = document.getElementById('final-score');
        const startButton = document.getElementById('start-button');
        const restartButton = document.getElementById('restart-button');
        
        // Game state
        let gameRunning = false;
        let score = 0;
        let player;
        let spikes = [];
        let gameSpeed = 2;
        let lastSpawnTime = 0;
        let animationId;
        
        // Player class
        class Player {
            constructor() {
                this.width = 50;
                this.height = 50;
                this.x = canvas.width / 2 - this.width / 2;
                this.y = canvas.height - this.height - 20;
                this.speed = 8;
                this.color = '#fdbb2d';
            }
            
            draw() {
                ctx.fillStyle = this.color;
                ctx.fillRect(this.x, this.y, this.width, this.height);
                
                // Draw player details
                ctx.fillStyle = '#0e1538';
                ctx.fillRect(this.x + 10, this.y + 10, 10, 15);
                ctx.fillRect(this.x + 30, this.y + 10, 10, 15);
                ctx.fillStyle = '#b21f1f';
                ctx.fillRect(this.x + 15, this.y + 35, 20, 5);
            }
            
            update() {
                // Player movement handled by key events
            }
        }
        
        // Spike class
        class Spike {
            constructor(x) {
                this.width = 30;
                this.height = 30;
                this.x = x;
                this.y = -this.height;
                this.speed = gameSpeed;
                this.color = '#ff6b6b';
            }
            
            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.moveTo(this.x, this.y + this.height);
                ctx.lineTo(this.x + this.width / 2, this.y);
                ctx.lineTo(this.x + this.width, this.y + this.height);
                ctx.closePath();
                ctx.fill();
            }
            
            update() {
                this.y += this.speed;
            }
        }
        
        // Initialize game
        function init() {
            player = new Player();
            spikes = [];
            score = 0;
            gameSpeed = 2;
            scoreDisplay.textContent = `Score: ${score}`;
        }
        
        // Spawn spikes
        function spawnSpike() {
            const x = Math.random() * (canvas.width - 30);
            spikes.push(new Spike(x));
        }
        
        // Check collisions
        function checkCollision() {
            for (let spike of spikes) {
                // Simple collision detection
                if (
                    player.x < spike.x + spike.width &&
                    player.x + player.width > spike.x &&
                    player.y < spike.y + spike.height &&
                    player.y + player.height > spike.y
                ) {
                    return true;
                }
            }
            return false;
        }
        
        // Update game state
        function update() {
            player.update();
            
            // Update spikes
            for (let i = spikes.length - 1; i >= 0; i--) {
                spikes[i].update();
                
                // Remove spikes that are off screen
                if (spikes[i].y > canvas.height) {
                    spikes.splice(i, 1);
                    score++;
                    scoreDisplay.textContent = `Score: ${score}`;
                    
                    // Increase game speed every 10 points
                    if (score % 10 === 0) {
                        gameSpeed += 0.5;
                    }
                }
            }
            
            // Spawn new spikes
            const currentTime = Date.now();
            if (currentTime - lastSpawnTime > 1000 - Math.min(score, 50) * 10) {
                spawnSpike();
                lastSpawnTime = currentTime;
            }
            
            // Check for collisions
            if (checkCollision()) {
                gameOver();
                return;
            }
        }
        
        // Draw everything
        function draw() {
            // Clear canvas
            ctx.fillStyle = '#0e1538';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw player
            player.draw();
            
            // Draw spikes
            for (let spike of spikes) {
                spike.draw();
            }
            
            // Draw ground
            ctx.fillStyle = '#1a2a6c';
            ctx.fillRect(0, canvas.height - 10, canvas.width, 10);
        }
        
        // Game loop
        function gameLoop() {
            if (!gameRunning) return;
            
            update();
            draw();
            
            animationId = requestAnimationFrame(gameLoop);
        }
        
        // Start game
        function startGame() {
            init();
            gameRunning = true;
            startScreen.style.display = 'none';
            gameOverScreen.style.display = 'none';
            gameLoop();
        }
        
        // Game over
        function gameOver() {
            gameRunning = false;
            cancelAnimationFrame(animationId);
            finalScoreDisplay.textContent = score;
            gameOverScreen.style.display = 'flex';
        }
        
        // Event listeners
        startButton.addEventListener('click', startGame);
        restartButton.addEventListener('click', startGame);
        
        // Keyboard controls
        const keys = {
            ArrowLeft: false,
            ArrowRight: false
        };
        
        window.addEventListener('keydown', (e) => {
            if (e.key in keys) {
                keys[e.key] = true;
                e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            if (e.key in keys) {
                keys[e.key] = false;
                e.preventDefault();
            }
        });
        
        // Handle player movement
        function handlePlayerMovement() {
            if (keys.ArrowLeft && player.x > 0) {
                player.x -= player.speed;
            }
            if (keys.ArrowRight && player.x < canvas.width - player.width) {
                player.x += player.speed;
            }
        }
        
        // Add movement handling to game loop
        const originalUpdate = update;
        update = function() {
            handlePlayerMovement();
            originalUpdate();
        };
        
        // Initialize the game on load
        window.addEventListener('load', init);