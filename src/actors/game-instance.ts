import { BoardActor } from '@/actors';
import { GameState } from '@/state';
import { CountdownSystem, HintSystem, PowerUpSystem, RenderSystem, RewardSystem, StatisticsSystem } from '@/systems';

/**
 * Configuration type for a game instance
 * @property root - The root HTML element where the game will be mounted
 * @property i18n - Internationalization dictionary containing localized strings
 * @property winScore - The score required to win the game
 */
type GameInstanceConfigType = {
	root: HTMLElement;
	i18n: Record<string, string>;
	winScore: number;
};

/**
 * Represents a game instance managing the core game logic and systems.
 * This class coordinates all game components including board management,
 * user interactions, scoring, and game state transitions.
 */
class GameInstance {
	/**
	 * The root HTML element where the game is rendered.
	 */
	private readonly root: HTMLElement;

	/**
	 * Internationalization strings for UI text.
	 */
	private readonly i18n: Record<string, string>;

	/**
	 * The game board representing the grid of cells.
	 */
	private readonly board: BoardActor;

	/**
	 * The current game state including score, moves, and selection status.
	 */
	private readonly state: GameState;

	/**
	 * System for handling hint functionality.
	 */
	private readonly hintSys: HintSystem;

	/**
	 * System for managing rewards and gift drops.
	 */
	private readonly rewardSys: RewardSystem;

	/**
	 * System for tracking game statistics.
	 */
	private readonly statsSys: StatisticsSystem;

	/**
	 * System for managing the countdown timer.
	 */
	private readonly countdownSys: CountdownSystem;

	/**
	 * System for handling power-up mechanics.
	 */
	private readonly powerupSys: PowerUpSystem;

	/**
	 * System for rendering the game UI.
	 */
	private readonly renderSys: RenderSystem;

	/**
	 * The currently dragged cell coordinates, or null if not dragging.
	 */
	private draggedCell: { r: number; c: number } | null;

	/**
	 * Indicates whether a drag operation is currently in progress.
	 */
	private isDragging: boolean;

	/**
	 * The target score required to win the game.
	 * @private
	 */
	private readonly winScore: number;

	/**
	 * Creates a new GameInstance.
	 * @param config - Configuration object containing i18n strings.
	 */
	constructor(config: GameInstanceConfigType) {
		this.root = config.root;
		this.i18n = config.i18n || {};
		this.winScore = config.winScore || 1000;

		this.board = new BoardActor(7, 7);
		this.state = new GameState();

		// Drag and drop state
		this.draggedCell = null;
		this.isDragging = false;

		this.renderSys = new RenderSystem(this.root, this.i18n);
		this.hintSys = new HintSystem(this, this.renderSys, this.board, this.state);
		this.statsSys = new StatisticsSystem();
		this.countdownSys = new CountdownSystem();
		this.powerupSys = new PowerUpSystem(this, this.statsSys, this.renderSys, this.board, this.state, this.i18n);
		this.rewardSys = new RewardSystem(this.powerupSys, this.renderSys, this.board, this.state);

		this.initSystems();
		this.initEventListeners();
	}

	/**
	 * Initializes global event listeners for the game.
	 */
	private initEventListeners() {
		// Add global mouse up handler to handle drops outside cells
		document.addEventListener('mouseup', this.handleGlobalMouseUp.bind(this));
	}

	/**
	 * Initializes all game systems.
	 */
	private initSystems() {
		this.countdownSys.init();
		this.hintSys.init();
		this.powerupSys.init();
	}

	/**
	 * Starts a new game by resetting all game state and initializing the board.
	 */
	startGame() {
		this.state.reset();

		this.renderSys.hideResults();

		// Reset drag state
		this.resetDragState();

		this.hintSys.clearHints();
		this.hintSys.resetHintTimer();

		this.powerupSys.reset();
		this.rewardSys.reset();

		this.renderSys.updateHighScore(this.statsSys.getHighScore());

		this.updateUI();

		this.createBoard();
	}

	/**
	 * Creates the initial board state with random pieces.
	 */
	createBoard() {
		this.board.fillRandom();
		this.renderBoard();
	}

	/**
	 * Renders the current board state to the UI.
	 */
	renderBoard() {
		this.renderSys.renderBoard(this.board.grid);

		for (let r = 0; r < this.board.height; r++) {
			for (let c = 0; c < this.board.width; c++) {
				const cell = this.getCellElement(r, c);

				if (!cell) continue;

				// Click handler for existing functionality
				cell.addEventListener('click', () => this.handleCellClick(r, c));

				// Drag and drop event handlers
				cell.addEventListener('mousedown', (e) => this.handleMouseDown(e, r, c));
				cell.addEventListener('mouseenter', (e) => this.handleMouseEnter(e, r, c));
				cell.addEventListener('mouseup', (e) => this.handleMouseUp(e, r, c));

				// Prevent default drag behavior
				cell.draggable = false;
				cell.addEventListener('dragstart', (e) => e.preventDefault());
			}
		}
	}

	/**
	 * Handles the mouse down event for drag operations.
	 * @param e - The mouse event.
	 * @param r - The row of the clicked cell.
	 * @param c - The column of the clicked cell.
	 */
	handleMouseDown(e: MouseEvent, r: number, c: number) {
		if (this.state.isProcessing || this.state.moves <= 0) return;

		e.preventDefault();
		this.isDragging = true;
		this.draggedCell = { r, c };

		// Add visual feedback for dragging
		this.renderSys.startDrag(r, c);
	}

	/**
	 * Handles the mouse enter event during drag operations.
	 * @param _e - The mouse event.
	 * @param r - The row of the hovered cell.
	 * @param c - The column of the hovered cell.
	 */
	handleMouseEnter(_e: MouseEvent, r: number, c: number) {
		if (!this.isDragging || !this.draggedCell) return;

		// Check if this is an adjacent cell
		const dr = Math.abs(this.draggedCell.r - r);
		const dc = Math.abs(this.draggedCell.c - c);

		if (dr + dc === 1) {
			// Highlight the target cell
			this.renderSys.highlightDragTarget(r, c);
		}
	}

	/**
	 * Handles the mouse up event for drag operations.
	 * @param e - The mouse event.
	 * @param r - The row of the released cell.
	 * @param c - The column of the released cell.
	 */
	handleMouseUp(e: MouseEvent, r: number, c: number) {
		if (!this.isDragging || !this.draggedCell) return;

		e.preventDefault();

		// Check if this is an adjacent cell
		const dr = Math.abs(this.draggedCell.r - r);
		const dc = Math.abs(this.draggedCell.c - c);

		if (dr + dc === 1) {
			// Perform the swap
			this.swapCells(this.draggedCell.r, this.draggedCell.c, r, c);
		}

		// Reset drag state
		this.resetDragState();
	}

	/**
	 * Handles global mouse up events to reset drag state when released outside board.
	 * @param e - The mouse event.
	 */
	handleGlobalMouseUp(e: MouseEvent) {
		if (!this.isDragging) return;

		// If mouse is released outside the board, reset drag state
		if (!e.target || !(e.target as HTMLElement).closest('.cell')) {
			this.resetDragState();
		}
	}

	/**
	 * Resets the drag state to its initial values.
	 */
	resetDragState() {
		if (this.draggedCell) {
			this.renderSys.endDrag(this.draggedCell.r, this.draggedCell.c);
		}

		// Remove all drag-target classes
		this.renderSys.clearDragTargets();

		this.isDragging = false;
		this.draggedCell = null;
	}

	/**
	 * Handles cell click events for selection and swapping.
	 * @param r - The row of the clicked cell.
	 * @param c - The column of the clicked cell.
	 */
	handleCellClick(r: number, c: number) {
		if (this.state.isProcessing || this.state.moves <= 0) return;
		if (!this.state.selectedCell) {
			this.selectCell(r, c);
			return;
		}
		if (this.state.selectedCell.r === r && this.state.selectedCell.c === c) {
			this.deselectCell();
			return;
		}
		const dr = Math.abs(this.state.selectedCell.r - r);
		const dc = Math.abs(this.state.selectedCell.c - c);
		if (dr + dc === 1) {
			this.swapCells(this.state.selectedCell.r, this.state.selectedCell.c, r, c);
			this.deselectCell();
		} else {
			this.deselectCell();
			this.selectCell(r, c);
		}
	}

	/**
	 * Selects a cell and updates the UI.
	 * @param r - The row of the cell to select.
	 * @param c - The column of the cell to select.
	 */
	selectCell(r: number, c: number) {
		this.state.selectedCell = { r, c };
		this.renderSys.selectCell(r, c);
	}

	/**
	 * Deselects the currently selected cell.
	 */
	deselectCell() {
		if (this.state.selectedCell) {
			this.renderSys.deselectCell(this.state.selectedCell.r, this.state.selectedCell.c);
			this.state.selectedCell = null;
		}
	}

	/**
	 * Gets the HTML element for a specific cell.
	 * @param r - The row of the cell.
	 * @param c - The column of the cell.
	 * @returns The HTML element for the cell, or null if not found.
	 */
	getCellElement(r: number, c: number) {
		return this.renderSys.getCellElement(r, c);
	}

	/**
	 * Gets the root HTML element of the game.
	 * @returns The root HTML element.
	 */
	getRoot() {
		return this.root;
	}

	/**
	 * Swaps two cells in the board and processes the result.
	 * @param r1 - The row of the first cell.
	 * @param c1 - The column of the first cell.
	 * @param r2 - The row of the second cell.
	 * @param c2 - The column of the second cell.
	 */
	async swapCells(r1: number, c1: number, r2: number, c2: number): Promise<void> {
		this.state.isProcessing = true;

		// Reset drag state before processing
		this.resetDragState();

		this.board.swapInGrid(r1, c1, r2, c2);

		this.renderBoard();

		await this.wait(200);
		const matches = this.board.findMatches();
		if (matches.length > 0) {
			this.state.comboMultiplier = 1;
			this.state.moves--;
			this.updateUI();
			await this.processMatches(matches);
			if (this.state.moves > 0) await this.checkDeadlock();
		} else {
			this.board.swapInGrid(r1, c1, r2, c2);
			const el1 = this.renderSys.getCellElement(r1, c1)!;
			const el2 = this.renderSys.getCellElement(r2, c2)!;
			el1.style.backgroundColor = 'rgba(255, 0, 0, 0.3)';
			el2.style.backgroundColor = 'rgba(255, 0, 0, 0.3)';
			await this.wait(300);
			this.renderBoard();
			this.state.isProcessing = false;
		}
	}

	/**
	 * Calculates the number of gift drops based on matches and combo step.
	 * @param matches - The matched cells.
	 * @param comboStep - The current combo step.
	 * @returns The number of gifts to drop.
	 */
	calculateGiftDrops(matches: { r: number; c: number }[], comboStep: number) {
		return this.rewardSys.calculateGiftDrops(matches, comboStep);
	}

	/**
	 * Processes matches by calculating rewards, updating score, and handling combos.
	 * @param matches - The matched cells.
	 * @param comboStep - The current combo step.
	 */
	async processMatches(matches: { r: number; c: number }[], comboStep = 0): Promise<void> {
		// Calculate gifts
		const giftsToDrop = this.calculateGiftDrops(matches, comboStep);

		// Gift animation
		for (let i = 0; i < giftsToDrop; i++) {
			setTimeout(() => this.rewardSys.animateGift(), i * 150);
		}
		this.rewardSys.addSessionGifts(giftsToDrop);

		// Points
		let points = matches.length * 10;
		let sizeBonus = 0;
		if (matches.length === 4) sizeBonus = 30;
		else if (matches.length === 5) sizeBonus = 80;
		else if (matches.length >= 6) sizeBonus = 150;

		points += sizeBonus;
		points = points * this.state.comboMultiplier;

		this.state.score += points;
		this.updateUI();

		this.rewardSys.checkScoreRewards(points);

		// Remove
		matches.forEach(({ r, c }) => {
			this.renderSys.markMatched(r, c);
			this.board.clear(r, c);
		});

		// Points text
		if (matches.length > 0) {
			const centerMatch = matches[Math.floor(matches.length / 2)];
			const cellEl = this.renderSys.getCellElement(centerMatch.r, centerMatch.c);
			if (cellEl) {
				const rect = cellEl.getBoundingClientRect();
				const boardRect = this.renderSys.getBoardRect();
				const x = rect.left - boardRect.left + rect.width / 2;
				const y = rect.top - boardRect.top;
				let text = `+${points}`;
				if (this.state.comboMultiplier > 1) text += ` (x${this.state.comboMultiplier}!)`;
				if (sizeBonus > 0) text = `⚡ ${text} ⚡`;
				this.renderSys.showFloatingText(text, x, y, { delay: 2000 });
			}
		}

		await this.wait(300);
		this.board.applyGravity();
		this.refillBoard();
		this.renderBoard();
		await this.wait(200);

		const newMatches = this.board.findMatches();
		if (newMatches.length > 0) {
			this.state.comboMultiplier++;
			// Recursion with increased combo step
			await this.processMatches(newMatches, comboStep + 1);
		} else {
			this.state.isProcessing = false;
			this.state.comboMultiplier = 1;
			this.checkGameState();
		}
	}

	/**
	 * Refills the board with new pieces after matches are cleared.
	 */
	refillBoard() {
		for (let r = 0; r < this.board.height; r++) {
			for (let c = 0; c < this.board.width; c++) {
				if (this.board.isEmptyCell(r, c)) {
					this.board.fillRandomCell(r, c);
					const el = this.getCellElement(r, c);
					if (el) el.classList.add('falling');
				}
			}
		}
	}

	/**
	 * Checks if the game is in a deadlock state and handles it.
	 */
	async checkDeadlock(): Promise<void> {
		if (!this.board.hasPossibleMoves()) {
			this.renderSys.showToast(this.i18n.noTurns);
			await this.wait(1000);
			this.renderSys.showToast('');
			this.shuffleBoard();
			if (!this.board.hasPossibleMoves()) this.shuffleBoard();
		}
	}

	/**
	 * Shuffles the board and checks for new matches.
	 */
	shuffleBoard() {
		this.board.shuffle();
		this.renderBoard();
		setTimeout(async () => {
			const matches = this.board.findMatches();
			if (matches.length > 0) {
				this.state.isProcessing = true;
				await this.processMatches(matches);
			}
		}, 300);
	}

	/**
	 * Checks the current game state and handles win/loss conditions.
	 */
	checkGameState() {
		if (this.state.moves <= 0) {
			let isWin = false;
			if (this.state.score >= this.winScore) {
				isWin = true;
			}

			this.statsSys.updateGameStats(this.state.score, isWin, this.rewardSys.getSessionGifts());
			this.statsSys.saveStats();

			// Reset drag state
			this.resetDragState();

			// Show game over modal with statistics
			const powerUpsUsed = this.statsSys.getPowerUpsUsed();
			this.renderSys.showGameOverModal(
				isWin,
				this.state.score,
				this.statsSys.getHighScore(),
				this.statsSys.getWins(),
				this.statsSys.getGamesPlayed(),
				this.rewardSys.getSessionGifts(),
				this.statsSys.getTotalGifts(),
				powerUpsUsed,
			);
			this.renderSys.updateHighScoreDisplay(this.statsSys.getHighScore());
		}
	}

	/**
	 * Updates the UI with current game state information.
	 */
	updateUI() {
		this.renderSys.updateUI(this.state.score, this.state.moves, this.rewardSys.getSessionGifts());
	}

	/**
	 * Waits for a specified number of milliseconds.
	 * @param ms - The number of milliseconds to wait.
	 * @returns A promise that resolves after the specified time.
	 */
	wait(ms: number) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	/**
	 * Shows the game board and starts a new game.
	 */
	showGameBoard() {
		this.startGame();
		this.renderSys.showGameBoard(true);
	}
}

export { GameInstance };
