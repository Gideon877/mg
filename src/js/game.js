class MemoryGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.container.classList.add('memory-game-container'); 
        
        this.baseConfig = {
            rows: 3,
            cols: 4,
            pairs: 6,
            flipDelay: 1000,
            level: 1 
        };

        this.currentConfig = { ...this.baseConfig };

        this.state = this.initialState();
        this.timerInterval = null;

        this.init();
    }

    initialState() {
        return {
            tiles: [],
            flippedTiles: [],
            matchedPairs: 0,
            attempts: 0,
            gameStarted: false,
            gameCompleted: false,
            startTime: null,
            elapsedTime: 0
        };
    }

    getLevelConfig(level) {
        switch (level) {
            case 1:
                return { rows: 3, cols: 4, pairs: 6, level: 1 }; 
            case 2:
                return { rows: 4, cols: 5, pairs: 10, level: 2 }; 
            case 3:
                return { rows: 5, cols: 6, pairs: 15, level: 3 }; 
            default:
                return { rows: 6, cols: 6, pairs: 18, level: level }; 
        }
    }

    init() {
        this.setupAccessibility();
        this.renderLandingPage();
    }

    startGame(config = this.baseConfig) {
        this.currentConfig = { ...this.currentConfig, ...config };
        this.state = this.initialState();
        this.createGrid();
        this.renderGameUI();
        this.state.gameStarted = true;
        this.state.startTime = Date.now();
        this.startTimer();
    }

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.timerInterval = setInterval(() => {
            if (this.state.gameStarted && !this.state.gameCompleted) {
                this.state.elapsedTime = Date.now() - this.state.startTime;
                const timeElement = document.getElementById('game-time');
                if (timeElement) {
                    timeElement.textContent = `Time: ${(this.state.elapsedTime / 1000).toFixed(1)}s`;
                }
            }
        }, 100);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    createGrid() {
        const { rows, cols, pairs } = this.currentConfig;
        const totalTiles = rows * cols;
        const actualPairs = Math.min(pairs, Math.floor(totalTiles / 2));

        let values = [];
        for (let i = 1; i <= actualPairs; i++) {
            values.push(i, i);
        }
        while (values.length < totalTiles) {
            values.push(0); 
        }

        values = this.shuffleArray(values);

        this.state.tiles = values.map((value, index) => ({
            id: index,
            value: value,
            isFlipped: false,
            isMatched: false,
            isEmpty: value === 0
        }));
    }

    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    flipTile(tileId) {
        if (!this.state.gameStarted || this.state.gameCompleted) return;

        const tile = this.state.tiles[tileId];

        if (tile.isFlipped || tile.isMatched || tile.isEmpty || this.state.flippedTiles.length >= 2) {
            return;
        }

        tile.isFlipped = true;
        this.state.flippedTiles.push(tile);
        this.renderTile(tile); 

        if (this.state.flippedTiles.length === 2) {
            this.checkMatch();
        }
    }

    checkMatch() {
        this.state.attempts++;
        this.updateStats(); 
        const [tile1, tile2] = this.state.flippedTiles;

        if (tile1.value === tile2.value && tile1.value !== 0) {
            setTimeout(() => {
                tile1.isMatched = true;
                tile2.isMatched = true;
                this.state.matchedPairs++;
                this.state.flippedTiles = [];

                this.renderTile(tile1);
                this.renderTile(tile2);
                this.updateStats();
                this.checkGameCompletion();
            }, this.currentConfig.flipDelay / 2);
        } else {
            setTimeout(() => {
                tile1.isFlipped = false;
                tile2.isFlipped = false;
                this.state.flippedTiles = [];
                this.renderTile(tile1);
                this.renderTile(tile2);
            }, this.currentConfig.flipDelay);
        }
    }

    checkGameCompletion() {
        if (this.state.matchedPairs >= this.currentConfig.pairs) {
            this.state.gameCompleted = true;
            this.state.endTime = Date.now();
            this.stopTimer();
            this.showCompletionScreen();
        }
    }

    showCompletionScreen() {
        const completionTime = (this.state.elapsedTime / 1000).toFixed(1);

        const nextLevelConfig = this.getLevelConfig(this.currentConfig.level + 1);
        const nextLevelAvailable = nextLevelConfig.pairs <= Math.floor(nextLevelConfig.rows * nextLevelConfig.cols / 2);

        const html = `
            <div class="modal-backdrop">
                <div class="completion-screen">
                    <h2>Game Complete! Level ${this.currentConfig.level}</h2>
                    <div class="stats">
                        <p>Time: ${completionTime}s</p>
                        <p>Attempts: ${this.state.attempts}</p>
                    </div>
                    <div class="completion-actions">
                        <button class="replay-btn" onclick="game.replay()">Play Again</button>
                        ${nextLevelAvailable ? 
                            `<button class="exit-btn" onclick="game.continueGame()">Continue (Level ${this.currentConfig.level + 1})</button>`
                            : '<p>You have completed all set levels!</p>'
                        }
                    </div>
                </div>
            </div>
        `;

        this.container.insertAdjacentHTML('beforeend', html);
    }

    replay() {
        const modal = this.container.querySelector('.modal-backdrop');
        if (modal) modal.remove();
        this.startGame(this.currentConfig);
    }

    continueGame() {
        const modal = this.container.querySelector('.modal-backdrop');
        if (modal) modal.remove();
        const nextConfig = this.getLevelConfig(this.currentConfig.level + 1);
        this.startGame(nextConfig);
    }

    exitToLanding() {
        this.stopTimer();
        this.state.gameStarted = false;
        this.renderLandingPage();
    }

    setupAccessibility() {
        this.container.setAttribute('role', 'application');
        this.container.setAttribute('aria-label', 'Memory card matching game');
    }

    renderLandingPage() {
        this.container.innerHTML = `
            <div class="landing-page">
                <h1>Memory Match Game</h1>
                <p>Test your memory by finding all the matching pairs!</p>
                <button class="start-btn" onclick="game.startGame(game.baseConfig)">Start Game (Level 1)</button>
            </div>
        `;
    }

    renderGameUI() {
        const { rows, cols } = this.currentConfig;
        const gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;

        this.container.innerHTML = `
            <div class="game-wrapper memory-game">
                <div class="game-header">
                    <button class="back-btn" onclick="game.exitToLanding()">&#x2190; Back</button>
                    <div class="stats">
                        <span id="game-level">Level: ${this.currentConfig.level}</span>
                        <span id="game-attempts">Attempts: ${this.state.attempts}</span>
                        <span id="game-matches">Matches: ${this.state.matchedPairs}/${this.currentConfig.pairs}</span>
                        <span id="game-time">Time: 0.0s</span>
                    </div>
                </div>
                <div id="tile-grid" class="tile-grid" style="grid-template: ${gridTemplate}">
                    ${this.state.tiles.map(tile => this.renderTileHTML(tile)).join('')}
                </div>
            </div>
        `;
    }

    updateStats() {
        const attemptsEl = document.getElementById('game-attempts');
        const matchesEl = document.getElementById('game-matches');
        
        if (attemptsEl) attemptsEl.textContent = `Attempts: ${this.state.attempts}`;
        if (matchesEl) matchesEl.textContent = `Matches: ${this.state.matchedPairs}/${this.currentConfig.pairs}`;
    }

    renderTileHTML(tile) {
        if (tile.isEmpty) {
            return `<div id="tile-${tile.id}" class="tile empty" aria-hidden="true"></div>`;
        }

        const isFlipped = tile.isFlipped || tile.isMatched;
        const tabIndex = tile.isMatched ? -1 : 0;

        return `
        <button id="tile-${tile.id}"
                class="tile ${isFlipped ? 'flipped' : ''} ${tile.isMatched ? 'matched' : ''}"
                onclick="game.flipTile(${tile.id})"
                onkeypress="if(event.key==='Enter'||event.key===' ') game.flipTile(${tile.id})"
                tabindex="${tabIndex}"
                aria-label="${isFlipped ? `Tile showing ${tile.value}` : 'Face down tile'}"
                ${tile.isMatched ? 'aria-disabled="true"' : ''}>
            <div class="tile-inner">
                <div class="tile-front"></div>
                <div class="tile-back" data-value="${tile.value}">${tile.value}</div>
            </div>
        </button>
    `;
    }

    renderTile(tile) {
        const tileElement = document.getElementById(`tile-${tile.id}`);
        if (!tileElement) return;

        const isFlipped = tile.isFlipped || tile.isMatched;
        const tabIndex = tile.isMatched ? -1 : 0;

        tileElement.className = `tile ${isFlipped ? 'flipped' : ''} ${tile.isMatched ? 'matched' : ''}`;
        tileElement.tabIndex = tabIndex;
        tileElement.setAttribute('aria-label', isFlipped ? `Tile showing ${tile.value}` : 'Face down tile');
        tileElement.setAttribute('aria-disabled', tile.isMatched ? 'true' : 'false');
    }
}
