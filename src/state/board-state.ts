import type { CellValueType } from '@/actors';

/**
 * Represents the state of a game board.
 * Manages the grid structure and provides methods to interact with board cells.
 */
class BoardState {
	/**
	 * The width of the game board in cells.
	 */
	private readonly _width: number;

	/**
	 * The height of the game board in cells.
	 */
	private readonly _height: number;

	/**
	 * The 2D grid representing the current state of the board.
	 * Each cell contains either a piece type or null if empty.
	 */
	private _grid: CellValueType[][] = [];

	/**
	 * Creates a new BoardState instance.
	 * @param width - The width of the game board in cells
	 * @param height - The height of the game board in cells
	 */
	constructor(width: number, height: number) {
		this._width = width;
		this._height = height;
		this.reset();
	}

	/**
	 * Gets the width of the game board.
	 * @returns The width in cells
	 */
	get width(): number {
		return this._width;
	}

	/**
	 * Gets the height of the game board.
	 * @returns The height in cells
	 */
	get height(): number {
		return this._height;
	}

	/**
	 * Gets the current grid state.
	 * @returns A 2D array representing the board state
	 */
	get grid(): CellValueType[][] {
		return this._grid;
	}

	/**
	 * Resets the board to its initial empty state.
	 * All cells are set to null, creating an empty grid.
	 */
	reset() {
		this._grid = Array(this._height)
			.fill(null)
			.map(() => Array(this._width).fill(null));
	}
}

export { BoardState };
