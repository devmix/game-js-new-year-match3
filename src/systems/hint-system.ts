import type { BoardActor } from '@/actors';
import type { GameInstance } from '@/actors/game-instance';
import type { GameState } from '@/state';
import type { RenderSystem } from './render-system';

/**
 * Represents a hint system for a match-3 game.
 * This class manages the display and timing of hints shown to players,
 * including highlighting possible moves on the game board.
 */
class HintSystem {
	/**
	 * The game instance this hint system belongs to
	 */
	private readonly _game: GameInstance;

	/**
	 * The game board that this hint system operates on
	 */
	private readonly _board: BoardActor;

	/**
	 * The render system used to update the visual representation of the game
	 */
	private readonly _renderSys: RenderSystem;

	/**
	 * The current game state
	 */
	private readonly _state: GameState;

	/**
	 * Timer for scheduling when the next hint should be shown
	 */
	private hintTimer: any;

	/**
	 * Timeout duration (in milliseconds) between hint displays
	 */
	private hintTimeout: number;

	/**
	 * Array of HTML elements that are currently highlighted as hints
	 */
	private hintCells: HTMLElement[];

	constructor(game: GameInstance, renderSystem: RenderSystem, board: BoardActor, state: GameState) {
		this._game = game;
		this._board = board;
		this._renderSys = renderSystem;
		this._state = state;

		this.hintTimer = null;
		this.hintTimeout = 10000; // 10 seconds
		this.hintCells = [];
	}

	/**
	 * Initialize the hint system by setting up event listeners for user interaction.
	 * These events reset the hint timer to prevent hints from appearing during active gameplay.
	 */
	init() {
		const el = this._renderSys.boardElement;
		el.addEventListener('click', () => this.resetHintTimer());
		el.addEventListener('mousedown', () => this.resetHintTimer());
		el.addEventListener('mouseup', () => this.resetHintTimer());
	}

	/**
	 * Reset the hint system to its initial state.
	 * This clears any existing hints and resets the hint timer.
	 */
	resetHintSystem() {
		// Clear existing hints
		this.clearHints();
		// Reset timer
		this.resetHintTimer();
	}

	/**
	 * Reset the hint timer, scheduling the next hint to be shown after the configured timeout period.
	 * If a previous timer was active, it will be cleared before setting a new one.
	 */
	resetHintTimer() {
		// Reset timer and restart
		if (this.hintTimer) {
			clearTimeout(this.hintTimer);
		}
		this.hintTimer = setTimeout(() => {
			this.showHint();
		}, this.hintTimeout);
	}

	/**
	 * Display a hint to the player by highlighting a possible move.
	 * If no moves are available or the game is in a processing state, no hint will be shown.
	 */
	showHint() {
		if (this._state.isProcessing || this._state.moves <= 0) return;

		const possibleMoves = this._board.findPossibleMoves();

		if (possibleMoves.length > 0) {
			// Select random possible move
			const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

			// Highlight both cells
			this.highlightHintCells(randomMove.from, randomMove.to, (r, c) => {
				return this._game.getCellElement(r, c);
			});

			// Automatically remove hint after 3 seconds
			// setTimeout(() => {
			//     this.clearHints();
			// }, 3000);
		}
	}

	/**
	 * Highlight two cells on the game board to indicate a possible move.
	 *
	 * @param cell1 - The first cell coordinates to highlight
	 * @param cell2 - The second cell coordinates to highlight
	 * @param getCellElement - Function that returns an HTML element for given row and column
	 */
	highlightHintCells(
		cell1: { r: number; c: number },
		cell2: {
			r: number;
			c: number;
		},
		getCellElement: (r: number, c: number) => HTMLElement | null,
	) {
		this.clearHints(); // Clear previous hints

		const el1 = getCellElement(cell1.r, cell1.c);
		const el2 = getCellElement(cell2.r, cell2.c);

		if (el1 && el2) {
			el1.classList.add('hint-cell');
			el2.classList.add('hint-cell');
			this.hintCells = [el1, el2];
		}
	}

	/**
	 * Remove all currently displayed hints from the game board.
	 * This clears the visual highlighting of hint cells.
	 */
	clearHints() {
		this.hintCells.forEach((cell: HTMLElement) => {
			cell.classList.remove('hint-cell');
		});
		this.hintCells = [];
	}
}

export { HintSystem };
