class MemoryGame {
    constructor(container, config = {}) {
        this.container = container;
        this.config = {
            rows: config.rows || 3,
            cols: config.cols || 4,
            pairs: config.pairs || 6,
            flipDelay: 1000,
            ...config
        };

        this.assetsLoaded = false;
        this.state = {
            tiles: [],
            flippedTiles: [],
            matchedPairs: 0,
            attempts: 0,
            gameStarted: false,
            gameCompleted: false,
            startTime: null,
            endTime: null
        };

        this.preloadAssets().then(() => {
            this.init();
            this.assetsLoaded = true;
        });
    }

    async preloadAssets() {
        const imagePromises = [];
        await Promise.all(imagePromises);
        await new Promise(resolve => setTimeout(resolve, 500)); 
    }

    init() {
        this.createGrid();
        this.setupAccessibility();
        this.render();
    }

    createGrid() {
        const totalTiles = this.config.rows * this.config.cols;
        const pairs = Math.min(this.config.pairs, Math.floor(totalTiles / 2));
        let values = [];
        for (let i = 1; i <= pairs; i++) {
            values.push(i, i);
        }
        while (values.length < totalTiles) {
            values.push(0); // Empty tiles
        }

        // shuffle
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

    createGrid() {
        const totalTiles = this.config.rows * this.config.cols;
        const pairs = Math.min(this.config.pairs, Math.floor(totalTiles / 2));

        // create pairs
        let values = [];
        for (let i = 1; i <= pairs; i++) {
            values.push(i, i);
        }

        while (values.length < totalTiles) {
            values.push(0);
        }

        // shuffle
        values = this.shuffleArray(values);

        this.state.tiles = values.map((value, index) => ({
            id: index,
            value: value,
            isFlipped: false,
            isMatched: false,
            isEmpty: value === 0
        }));
    }

    flipTile(tileId) {
        const tile = this.state.tiles[tileId];

        if (!this.state.gameStarted) {
            this.startGame();
        }

        if (tile.isFlipped || tile.isMatched || tile.isEmpty || this.state.flippedTiles.length >= 2) {
            return;
        }

        tile.isFlipped = true;
        this.state.flippedTiles.push(tile);

        this.render();

        if (this.state.flippedTiles.length === 2) {
            this.checkMatch();
        }
    }

    checkMatch() {
        this.state.attempts++;
        const [tile1, tile2] = this.state.flippedTiles;

        if (tile1.value === tile2.value && tile1.value !== 0) {
            setTimeout(() => {
                tile1.isMatched = true;
                tile2.isMatched = true;
                this.state.matchedPairs++;
                this.state.flippedTiles = [];

                this.dispatchEvent('bm_pair_match', {
                    pairsFound: this.state.matchedPairs,
                    attempts: this.state.attempts
                });

                this.render();
                this.checkGameCompletion();
            }, this.config.flipDelay / 2);
        } else {
            // no match
            setTimeout(() => {
                tile1.isFlipped = false;
                tile2.isFlipped = false;
                this.state.flippedTiles = [];
                this.render();
            }, this.config.flipDelay);
        }
    }

    startGame() {
        this.state.gameStarted = true;
        this.state.startTime = Date.now();
        this.dispatchEvent('bm_game_start', {});
    }

    checkGameCompletion() {
        const totalPossiblePairs = this.config.pairs;
        if (this.state.matchedPairs >= totalPossiblePairs) {
            this.state.gameCompleted = true;
            this.state.endTime = Date.now();

            this.dispatchEvent('bm_game_complete', {
                attempts: this.state.attempts,
                timeMs: this.state.endTime - this.state.startTime
            });

            this.showCompletionScreen();
        }
    }

    showCompletionScreen() {
        const completionTime = ((this.state.endTime - this.state.startTime) / 1000).toFixed(1);

        const html = `
            <div class="completion-screen">
                <h2>Game Complete!</h2>
                <div class="stats">
                    <p>Time: ${completionTime}s</p>
                    <p>Attempts: ${this.state.attempts}</p>
                </div>
                <div class="completion-actions">
                    <button class="replay-btn" onclick="game.replay()">Play Again</button>
                    <button class="exit-btn" onclick="game.exit()">Continue</button>
                </div>
            </div>
        `;

        this.container.innerHTML += html;
    }

    replay() {
        this.state = {
            tiles: [],
            flippedTiles: [],
            matchedPairs: 0,
            attempts: 0,
            gameStarted: false,
            gameCompleted: false,
            startTime: null,
            endTime: null
        };

        this.createGrid();
        this.render();
    }

    exit() {
        this.dispatchEvent('bm_exit_click', {});
        // GWD will handle the actual exit
        if (typeof gwd !== 'undefined' && gwd.actions && gwd.actions.exit) {
           if (gwd.actions && gwd.actions.exit) {
                gwd.actions.exit();
                return;
            }
            
            if (Enabler && Enabler.exit) {
                Enabler.exit('Exit');
                return;
            }
        }
    }

    dispatchEvent(eventName, detail) {
        window.dispatchEvent(new CustomEvent(eventName, { detail }));
    }

    setupAccessibility() {
        this.container.setAttribute('role', 'application');
        this.container.setAttribute('aria-label', 'Memory card matching game');
    }

    render() {
        const gridTemplate = `repeat(${this.config.rows}, 1fr) / repeat(${this.config.cols}, 1fr)`;

        const html = `
            <div class="game-header">
                <div class="stats">
                    <span>Attempts: ${this.state.attempts}</span>
                    <span>Matches: ${this.state.matchedPairs}/${this.config.pairs}</span>
                </div>
            </div>
            <div class="tile-grid" style="grid-template: ${gridTemplate}">
                ${this.state.tiles.map(tile => this.renderTile(tile)).join('')}
            </div>
        `;

        this.container.innerHTML = html;
    }

    renderTile(tile) {
        if (tile.isEmpty) {
            return `<div class="tile empty" aria-hidden="true"></div>`;
        }

        const isFlipped = tile.isFlipped || tile.isMatched;
        const tabIndex = tile.isMatched ? -1 : 0;

        return `
        <button class="tile ${isFlipped ? 'flipped' : ''} ${tile.isMatched ? 'matched' : ''}"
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
}