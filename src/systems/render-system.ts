import { Asserts } from '@/utils/asserts';

/**
 * System for handling UI rendering and DOM operations.
 * This class encapsulates all functionality related to updating the visual elements
 * of the game board and UI components.
 */
class RenderSystem {
	/**
	 * The root HTML element that contains the entire game UI
	 */
	private readonly root: HTMLElement;

	/**
	 * Internationalization data for translating UI text
	 */
	private readonly i18n: Record<string, string>;

	/**
	 * The main game widget container element
	 */
	private gameWidgetEl: HTMLElement;

	/**
	 * The toast notification element
	 */
	private toastEl: HTMLElement;

	/**
	 * Element displaying the current score
	 */
	private scoreEl: HTMLElement;

	/**
	 * Element displaying the remaining moves
	 */
	private movesEl: HTMLElement;

	/**
	 * Element displaying the high score
	 */
	private highScoreEl: HTMLElement;

	/**
	 * The board container element
	 */
	private boardEl: HTMLElement;

	/**
	 * Element displaying the number of gift boxes
	 */
	private giftBoxesEl: HTMLElement;

	/**
	 * Element containing the gift queue
	 */
	private giftQueueEl: HTMLElement;

	/**
	 * The game over modal overlay element
	 */
	private resultsWindowEl: HTMLElement;

	/**
	 * Title element within the game over modal
	 */
	private resultsWindowTitleEl: HTMLElement;

	/**
	 * Element displaying the final score in the game over modal
	 */
	private finalScoreEl: HTMLElement;

	/**
	 * Element displaying the final high score in the game over modal
	 */
	private finalHighScoreEl: HTMLElement;

	/**
	 * Element displaying the number of wins in the game over modal
	 */
	private finalWinsEl: HTMLElement;

	/**
	 * Element displaying the total games played in the game over modal
	 */
	private finalGamesEl: HTMLElement;

	/**
	 * Element displaying the gifts collected in the game over modal
	 */
	private finalGiftsEl: HTMLElement;

	/**
	 * Element displaying the total gifts in the game over modal
	 */
	private finalTotalGiftsEl: HTMLElement;

	/**
	 * Element displaying shuffle power-up usage count in the game over modal
	 */
	private finalPowerupUsedShuffleEl: HTMLElement;

	/**
	 * Element displaying bomb power-up usage count in the game over modal
	 */
	private finalPowerupUsedBombEl: HTMLElement;

	/**
	 * Element displaying cleanup power-up usage count in the game over modal
	 */
	private finalPowerupUsedCleanupEl: HTMLElement;

	/**
	 * Element displaying moves power-up usage count in the game over modal
	 */
	private finalPowerupUsedMovesEl: HTMLElement;

	/**
	 * Creates a new RenderSystem instance
	 *
	 * @param root - The root HTML element that will contain the game UI
	 * @param i18n - Internationalization data for translating UI text
	 */
	constructor(root: HTMLElement, i18n: Record<string, string>) {
		this.root = root;
		this.i18n = i18n;

		root.innerHTML = this.createHTML();

		this.gameWidgetEl = Asserts.requireElement('.game-widget', this.root);
		this.toastEl = Asserts.requireElement('.toast', this.root);

		this.scoreEl = Asserts.requireElement('.score', this.root);
		this.movesEl = Asserts.requireElement('.moves', this.root);
		this.highScoreEl = Asserts.requireElement('.high-score', this.root);

		this.boardEl = Asserts.requireElement('.board', this.root);

		this.giftBoxesEl = Asserts.requireElement('.gift-boxes', this.root);
		this.giftQueueEl = Asserts.requireElement('.gift-queue', this.root);

		this.resultsWindowEl = Asserts.requireElement('.game-over-modal', this.root);
		this.resultsWindowTitleEl = Asserts.requireElement('.modal-title', this.root);
		this.finalScoreEl = Asserts.requireElement('.final-score', this.root);
		this.finalHighScoreEl = Asserts.requireElement('.final-high-score', this.root);
		this.finalWinsEl = Asserts.requireElement('.final-wins', this.root);
		this.finalGamesEl = Asserts.requireElement('.final-games', this.root);
		this.finalGiftsEl = Asserts.requireElement('.final-gifts', this.root);
		this.finalTotalGiftsEl = Asserts.requireElement('.final-total-gifts', this.root);
		this.finalPowerupUsedShuffleEl = Asserts.requireElement('.powerup-shuffle-count', this.root);
		this.finalPowerupUsedBombEl = Asserts.requireElement('.powerup-bomb-count', this.root);
		this.finalPowerupUsedCleanupEl = Asserts.requireElement('.powerup-cleanup-count', this.root);
		this.finalPowerupUsedMovesEl = Asserts.requireElement('.powerup-moves-count', this.root);
	}

	/**
	 * Creates the HTML structure for the game UI
	 *
	 * @returns The complete HTML string for the game interface
	 */
	private createHTML(): string {
		return `<div class="game-widget collapsed">
        <div class="toast"> </div>

        <h1 class="title-glow">${this.i18n.title}</h1>

        <header class="flex flex-wrap justify-content-center justify-content-lg-between">
            <div class="countdown-container">
                <div class="time-box">
                    <span class="time-value" id="cd-days">00</span>
                    <span class="time-label">${this.i18n.days}</span>
                </div>
                <div class="time-box">
                    <span class="time-value" id="cd-hours">00</span>
                    <span class="time-label">${this.i18n.hours}</span>
                </div>
                <div class="time-box">
                    <span class="time-value" id="cd-mins">00</span>
                    <span class="time-label">${this.i18n.minutes}</span>
                </div>
                <div class="time-box">
                    <span class="time-value" id="cd-secs">00</span>
                    <span class="time-label">${this.i18n.seconds}</span>
                </div>
                <button class="game-btn toggle-game" onclick="window.game.showGameBoard(); return true;">${this.i18n.speedUp}
                </button>
            </div>
            <div class="stats">
                <div class="stat-box">
                    <span class="stat-label">${this.i18n.points}</span>
                    <span class="stat-value score">0</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">${this.i18n.turns}</span>
                    <span class="stat-value moves">20</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">${this.i18n.record}</span>
                    <span class="stat-value high-score">0</span>
                </div>
            </div>
        </header>

        <div class="game-play-area">
            <div>
                <div class="board-container">
                    <div class="board"></div>
                </div>

                <!-- Панель усилений -->
                <div class="power-ups-panel">
                    <div class="power-ups-grid">
                        <div class="power-up-item" data-powerup="shuffle">
                            <div class="power-up-icon" id="shuffle-icon" title="${this.i18n.shuffle} the playing field">🔄</div>
                            <div class="power-up-count" id="shuffle-count">3</div>
                        </div>
                        <div class="power-up-item" data-powerup="bomb">
                            <div class="power-up-icon" id="bomb-icon"
                                 title="${this.i18n.bomb} clears a 3x3 area around the selected cell.">💣
                            </div>
                            <div class="power-up-count" id="bomb-count">2</div>
                        </div>
                        <div class="power-up-item" data-powerup="cleanup">
                            <div class="power-up-icon" id="cleanup-icon"
                                 title="${this.i18n.cleanup} destroys all cells of the rarest type on the field">🧹
                            </div>
                            <div class="power-up-count" id="cleanup-count">1</div>
                        </div>
                        <div class="power-up-item" data-powerup="moves">
                            <div class="power-up-icon" id="moves-icon" title="${this.i18n.moves} adds 5 extra moves">⚡
                            </div>
                            <div class="power-up-count" id="moves-count">1</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="side-panel">
                <div class="gift-queue"></div>
                <div>
                    <div class="gift-boxes">x0</div>
                    <div class="gift-box">🎁</div>
                </div>
            </div>
        </div>

        <div class="controls">
            <button class="game-btn" onclick="window.game.startGame()">${this.i18n.reset}</button>
        </div>

        <div class="modal-overlay game-over-modal">
            <div class="modal-content">
                <div class="modal-title">${this.i18n.gameOver}</div>

                <!-- Статистика -->
                <div class="stats-grid">
                    <div class="stats-row"><span>${this.i18n.points}:</span> <b class="stats-val final-score">0</b></div>
                    <div class="stats-row"><span>${this.i18n.record}:</span> <b class="stats-val final-high-score">0</b></div>
                    <div class="stats-row"><span>${this.i18n.wins}:</span> <b class="stats-val final-wins">0</b></div>
                    <div class="stats-row"><span>${this.i18n.totalGames}:</span> <b class="stats-val final-games">0</b></div>
                    <div class="stats-row"
                         style="grid-column: span 2; border-top: 1px solid rgba(255,255,255,0.1); padding-top:5px; margin-top:5px;">
                        <span>🎁 ${this.i18n.giftsCollected}:</span> <b class="stats-val final-gifts" style="color:#ffd700">0</b>
                    </div>
                    <div class="stats-row" style="grid-column: span 2;">
                        <span>🎁 ${this.i18n.totalGifts}:</span> <b class="stats-val final-total-gifts">0</b>
                    </div>
                </div>

                <div class="power-up-stats-container">
                    <div class="stats-title">${this.i18n.powerUpsUsed}:</div>
                    <div class="power-up-stats-grid">
                        <div class="power-up-stat-item">
                            <span class="power-up-stat-icon">🔄</span>
                            <span class="power-up-stat-value powerup-shuffle-count">0</span>
                        </div>
                        <div class="power-up-stat-item">
                            <span class="power-up-stat-icon">💣</span>
                            <span class="power-up-stat-value powerup-bomb-count">0</span>
                        </div>
                        <div class="power-up-stat-item">
                            <span class="power-up-stat-icon">🧹</span>
                            <span class="power-up-stat-value powerup-cleanup-count">0</span>
                        </div>
                        <div class="power-up-stat-item">
                            <span class="power-up-stat-icon">⚡</span>
                            <span class="power-up-stat-value powerup-moves-count">0</span>
                        </div>
                    </div>
                </div>

                <button class="game-btn" onclick="window.game.startGame()">${this.i18n.playAgain}</button>
            </div>
        </div>
    </div>`;
	}

	/**
	 * Gets the board element for direct DOM manipulation
	 *
	 * @returns The HTMLElement representing the game board
	 */
	get boardElement(): HTMLElement {
		return this.boardEl;
	}

	/**
	 * Updates the UI with current game state values
	 *
	 * @param score - Current score to display
	 * @param moves - Remaining moves to display
	 * @param gifts - Number of gifts to display
	 */
	updateUI(score: number, moves: number, gifts: number) {
		this.scoreEl.textContent = score.toString();
		this.movesEl.textContent = moves.toString();
		this.giftBoxesEl.textContent = `x${gifts}`;
	}

	/**
	 * Shows a toast notification with the given message
	 *
	 * @param msg - The message to display in the toast notification
	 */
	showToast(msg: string) {
		this.toastEl.textContent = msg;
		this.toastEl.classList.add('show');
		if (!msg) this.toastEl.classList.remove('show');
	}

	/**
	 * Displays floating text at specific coordinates
	 *
	 * @param text - The text to display
	 * @param x - The x-coordinate for positioning
	 * @param y - The y-coordinate for positioning
	 * @param options - Optional styling and behavior settings for the floating text
	 */
	showFloatingText(text: string, x: number, y: number, options: any = {}) {
		const floatEl = document.createElement('div');
		floatEl.classList.add('floating-text');

		// Apply options
		if (options.className) {
			floatEl.classList.add(options.className);
		}

		if (options.color) {
			floatEl.style.color = options.color;
		}

		if (options.fontSize) {
			floatEl.style.fontSize = options.fontSize;
		}

		floatEl.textContent = text;
		floatEl.style.left = `${x}px`;
		floatEl.style.top = `${y}px`;
		this.root.getElementsByClassName('board-container')[0].appendChild(floatEl);

		// Remove element after animation
		setTimeout(() => floatEl.remove(), options.delay || 1000);
	}

	/**
	 * Displays the game over modal with statistics
	 *
	 * @param isWin - Whether the player won or lost
	 * @param score - Final score achieved
	 * @param highScore - Highest score recorded
	 * @param wins - Number of games won
	 * @param gamesPlayed - Total number of games played
	 * @param giftsCollected - Gifts collected during this game session
	 * @param totalGifts - Total gifts collected across all sessions
	 * @param powerUpsUsed - Object containing usage counts for each power-up type
	 */
	showGameOverModal(
		isWin: boolean,
		score: number,
		highScore: number,
		wins: number,
		gamesPlayed: number,
		giftsCollected: number,
		totalGifts: number,
		powerUpsUsed: any,
	) {
		this.resultsWindowTitleEl.textContent = isWin ? this.i18n.win : this.i18n.gameOver;
		this.resultsWindowTitleEl.style.color = isWin ? '#ffd700' : '#fff';

		this.finalScoreEl.textContent = score.toString();
		this.finalHighScoreEl.textContent = highScore.toString();
		this.finalWinsEl.textContent = wins.toString();
		this.finalGamesEl.textContent = gamesPlayed.toString();
		this.finalGiftsEl.textContent = giftsCollected.toString();
		this.finalTotalGiftsEl.textContent = totalGifts.toString();

		// Update power-ups usage statistics
		this.finalPowerupUsedShuffleEl.textContent = powerUpsUsed.shuffle || 0;
		this.finalPowerupUsedBombEl.textContent = powerUpsUsed.bomb || 0;
		this.finalPowerupUsedCleanupEl.textContent = powerUpsUsed.cleanup || 0;
		this.finalPowerupUsedMovesEl.textContent = powerUpsUsed.moves || 0;

		this.resultsWindowEl.classList.add('active');
	}

	/**
	 * Hides the game over modal
	 */
	hideGameOverModal() {
		this.resultsWindowEl.classList.remove('active');
	}

	/**
	 * Renders the game board with the provided board state
	 *
	 * @param board - 2D array representing the current game board state
	 */
	renderBoard(board: any[][]) {
		this.boardEl.innerHTML = '';

		for (let r = 0; r < board.length; r++) {
			for (let c = 0; c < board[r].length; c++) {
				const cell = document.createElement('div');
				cell.classList.add('cell');
				cell.dataset.r = r.toString();
				cell.dataset.c = c.toString();
				cell.textContent = board[r][c];

				this.boardEl.appendChild(cell);
			}
		}
	}

	/**
	 * Gets a specific cell element by coordinates
	 *
	 * @param r - Row index of the cell to retrieve
	 * @param c - Column index of the cell to retrieve
	 * @returns The HTMLElement for the specified cell, or null if not found
	 */
	getCellElement(r: number, c: number): HTMLElement | null {
		const children = this.boardEl.children;
		if (r < 0 || r >= children.length || c < 0) return null;

		// Calculate index based on grid dimensions
		const gridSize = Math.sqrt(children.length);
		const index = r * gridSize + c;
		return children[index] as HTMLElement | null;
	}

	/**
	 * Adds visual feedback to a selected cell
	 *
	 * @param r - Row index of the cell to select
	 * @param c - Column index of the cell to select
	 */
	selectCell(r: number, c: number) {
		const el = this.getCellElement(r, c);
		if (el) {
			el.classList.add('selected');
		}
	}

	/**
	 * Removes visual feedback from a previously selected cell
	 *
	 * @param r - Row index of the cell to deselect
	 * @param c - Column index of the cell to deselect
	 */
	deselectCell(r: number, c: number) {
		const el = this.getCellElement(r, c);
		if (el) {
			el.classList.remove('selected');
		}
	}

	/**
	 * Adds visual feedback for dragging a cell
	 *
	 * @param r - Row index of the cell to start dragging
	 * @param c - Column index of the cell to start dragging
	 */
	startDrag(r: number, c: number) {
		const el = this.getCellElement(r, c);
		if (el) {
			el.classList.add('dragging');
			el.style.cursor = 'grabbing';
			el.style.zIndex = '10';
			el.style.transform = 'scale(1.1)';
		}
	}

	/**
	 * Removes visual feedback for dragging a cell
	 *
	 * @param r - Row index of the cell to stop dragging
	 * @param c - Column index of the cell to stop dragging
	 */
	endDrag(r: number, c: number) {
		const el = this.getCellElement(r, c);
		if (el) {
			el.classList.remove('dragging');
			el.style.cursor = '';
			el.style.zIndex = '';
			el.style.transform = '';
		}
	}

	/**
	 * Highlights a target cell during drag operations
	 *
	 * @param r - Row index of the cell to highlight
	 * @param c - Column index of the cell to highlight
	 */
	highlightDragTarget(r: number, c: number) {
		const el = this.getCellElement(r, c);
		if (el) {
			el.classList.add('drag-target');
		}
	}

	/**
	 * Removes highlighting from all drag target cells
	 */
	clearDragTargets() {
		document.querySelectorAll('.drag-target').forEach((cell) => {
			cell.classList.remove('drag-target');
		});
	}

	/**
	 * Adds visual feedback for matched cells (during animations or effects)
	 *
	 * @param r - Row index of the cell to mark as matched
	 * @param c - Column index of the cell to mark as matched
	 */
	markMatched(r: number, c: number) {
		const el = this.getCellElement(r, c);
		if (el) {
			el.classList.add('matched');
		}
	}

	/**
	 * Updates the high score display in the UI
	 *
	 * @param highScore - The new high score to display
	 */
	updateHighScoreDisplay(highScore: number) {
		this.highScoreEl.textContent = highScore.toString();
	}

	/**
	 * Adds CSS classes to the board element
	 *
	 * @param classes - One or more class names to add
	 */
	addBoardClasses(...classes: string[]) {
		this.boardElement.classList.add(...classes);
	}

	/**
	 * Removes CSS classes from the board element
	 *
	 * @param classes - One or more class names to remove
	 */
	removeBoardClasses(...classes: string[]) {
		this.boardElement.classList.remove(...classes);
	}

	/**
	 * Gets the bounding rectangle of the game board for coordinate calculations
	 *
	 * @returns The DOMRect of the board element
	 */
	getBoardRect() {
		return this.boardEl.getBoundingClientRect();
	}

	/**
	 * Hides the results modal overlay
	 */
	hideResults() {
		this.resultsWindowEl.classList.remove('active');
	}

	/**
	 * Updates the high score display in the UI
	 *
	 * @param score - The new high score to display
	 */
	updateHighScore(score: number) {
		this.highScoreEl.textContent = `${score}`;
	}

	/**
	 * Creates and drops a gift animation from the top of the screen
	 *
	 * @returns The created gift element that was added to the gift queue
	 */
	dropGift() {
		const gift = document.createElement('div');
		gift.classList.add('falling-gift');
		gift.textContent = '🎁';

		const leftPos = Math.random() * 80;
		gift.style.left = `${leftPos}%`;

		const rot = `${Math.random() * 90 - 45}deg`;
		gift.style.setProperty('--rot', rot);

		return this.giftQueueEl.appendChild(gift);
	}

	/**
	 * Shows or hides the game board section
	 *
	 * @param visible - Whether to show (true) or hide (false) the game board
	 */
	showGameBoard(visible: boolean) {
		if (visible) {
			this.gameWidgetEl.classList.add('expanded');
			this.gameWidgetEl.classList.remove('collapsed');
		} else {
			this.gameWidgetEl.classList.remove('expanded');
			this.gameWidgetEl.classList.add('collapsed');
		}
	}
}

export { RenderSystem };
