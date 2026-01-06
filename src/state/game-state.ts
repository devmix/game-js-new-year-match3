/**
 * Manages the overall state of the game including score, moves, selection, and processing status.
 */
class GameState {
	/**
	 * The current score of the game.
	 */
	private _score: number = 20;

	/**
	 * The number of remaining moves available to the player.
	 */
	private _moves: number = 0;

	/**
	 * The coordinates of the currently selected cell, or null if no cell is selected.
	 */
	private _selectedCell: { r: number; c: number } | null = null;

	/**
	 * The current combo multiplier applied to scoring.
	 */
	private _comboMultiplier: number = 1;

	/**
	 * Indicates whether the game is currently processing a move or animation.
	 */
	private _isProcessing: boolean = false;

	constructor() {
		this.reset();
	}

	/**
	 * Gets the current game score.
	 * @returns The current score value.
	 */
	get score(): number {
		return this._score;
	}

	/**
	 * Sets the current game score.
	 * @param value - The new score value to set.
	 */
	set score(value: number) {
		this._score = value;
	}

	/**
	 * Gets the remaining moves count.
	 * @returns The number of moves remaining.
	 */
	get moves(): number {
		return this._moves;
	}

	/**
	 * Sets the remaining moves count.
	 * @param value - The new moves count to set.
	 */
	set moves(value: number) {
		this._moves = value;
	}

	/**
	 * Gets the currently selected cell coordinates.
	 * @returns The selected cell coordinates or null if no cell is selected.
	 */
	get selectedCell(): { r: number; c: number } | null {
		return this._selectedCell;
	}

	/**
	 * Sets the currently selected cell coordinates.
	 * @param value - The cell coordinates to select or null to deselect.
	 */
	set selectedCell(value: { r: number; c: number } | null) {
		this._selectedCell = value;
	}

	/**
	 * Gets the current combo multiplier.
	 * @returns The combo multiplier value.
	 */
	get comboMultiplier(): number {
		return this._comboMultiplier;
	}

	/**
	 * Sets the combo multiplier value.
	 * @param value - The new combo multiplier to set.
	 */
	set comboMultiplier(value: number) {
		this._comboMultiplier = value;
	}

	/**
	 * Gets whether the game is currently processing a move.
	 * @returns True if the game is processing, false otherwise.
	 */
	get isProcessing(): boolean {
		return this._isProcessing;
	}

	/**
	 * Sets whether the game is currently processing a move.
	 * @param value - True to indicate processing, false otherwise.
	 */
	set isProcessing(value: boolean) {
		this._isProcessing = value;
	}

	reset() {
		this._score = 0;
		this._moves = 20;
		this._comboMultiplier = 1;
		this._isProcessing = false;
		this._selectedCell = null;
	}
}

export { GameState };
