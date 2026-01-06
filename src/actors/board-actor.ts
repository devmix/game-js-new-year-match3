import { BoardState } from '@/state';

/**
 * Type representing the value of a cell on the game board.
 * Can be a string (representing a game piece) or null (empty cell).
 */
type CellValueType = string | null;

/**
 * Represents the game board for a match-3 style game.
 * Manages the grid state, piece placement, matching logic, and game mechanics.
 */
class BoardActor {
	/**
	 * Array of possible game piece types.
	 */
	private readonly _types: string[];

	private state: BoardState;

	/**
	 * Creates a new GameBoard instance.
	 * @param width - The width of the game board in cells
	 * @param height - The height of the game board in cells
	 */
	constructor(width: number, height: number) {
		this._types = ['🎄', '🎁', '⭐', '🔔', '🧤', '🔥'];
		this.state = new BoardState(width, height);
		this.reset();
	}

	/**
	 * Gets the width of the game board.
	 * @returns The width in cells
	 */
	get width(): number {
		return this.state.width;
	}

	/**
	 * Gets the height of the game board.
	 * @returns The height in cells
	 */
	get height(): number {
		return this.state.height;
	}

	/**
	 * Gets the current grid state.
	 * @returns A 2D array representing the board state
	 */
	get grid(): CellValueType[][] {
		return this.state.grid;
	}

	/**
	 * Resets the game board to its initial empty state.
	 */
	reset() {
		this.state.reset();
	}

	/**
	 * Finds all matched cells on the board.
	 * A match occurs when three or more identical pieces are aligned horizontally or vertically.
	 * @returns Array of matched cell coordinates
	 */
	findMatches(): { r: number; c: number }[] {
		const matchedCells = new Set<string>();

		// Check horizontal matches - optimized for performance
		for (let r = 0; r < this.height; r++) {
			let c = 0;
			while (c < this.width - 2) {
				const type = this.grid[r][c];
				if (type && this.grid[r][c + 1] === type && this.grid[r][c + 2] === type) {
					// Add all matched cells
					let matchLength = 3;
					while (c + matchLength < this.width && this.grid[r][c + matchLength] === type) {
						matchLength++;
					}

					for (let i = 0; i < matchLength; i++) {
						matchedCells.add(`${r},${c + i}`);
					}

					c += matchLength;
				} else {
					c++;
				}
			}
		}

		// Check vertical matches - optimized for performance
		for (let c = 0; c < this.width; c++) {
			let r = 0;
			while (r < this.height - 2) {
				const type = this.grid[r][c];
				if (type && this.grid[r + 1][c] === type && this.grid[r + 2][c] === type) {
					// Add all matched cells
					let matchLength = 3;
					while (r + matchLength < this.height && this.grid[r + matchLength][c] === type) {
						matchLength++;
					}

					for (let i = 0; i < matchLength; i++) {
						matchedCells.add(`${r + i},${c}`);
					}

					r += matchLength;
				} else {
					r++;
				}
			}
		}

		return Array.from(matchedCells).map((str) => {
			const [r, c] = str.split(',').map(Number);
			return { r, c };
		});
	}

	/**
	 * Checks if there are possible moves on the board.
	 * A move is possible if swapping two adjacent pieces creates a match.
	 * @returns True if there are possible moves, false otherwise
	 */
	hasPossibleMoves(): boolean {
		// Early exit if board is too small
		if (this.width < 2 || this.height < 2) {
			return false;
		}

		// Instead of swapping and checking all matches every time,
		// we'll implement a more efficient approach that looks for potential patterns
		for (let r = 0; r < this.height; r++) {
			for (let c = 0; c < this.width; c++) {
				// Check right neighbor
				if (c < this.width - 1) {
					const matches = this.testSwap(r, c, r, c + 1);
					if (matches.length > 0) {
						return true;
					}
				}
				// Check down neighbor
				if (r < this.height - 1) {
					const matches = this.testSwap(r, c, r + 1, c);
					if (matches.length > 0) {
						return true;
					}
				}
			}
		}
		return false;
	}

	/**
	 * Tests what would happen if two cells were swapped without actually swapping them.
	 * This is a more efficient approach than full board swapping and matching.
	 * @param r1 - Row of first cell
	 * @param c1 - Column of first cell
	 * @param r2 - Row of second cell
	 * @param c2 - Column of second cell
	 * @returns Array of matched cells if a match would occur, otherwise empty array
	 */
	private testSwap(r1: number, c1: number, r2: number, c2: number): { r: number; c: number }[] {
		// Save original values
		const originalValue1 = this.grid[r1][c1];
		const originalValue2 = this.grid[r2][c2];

		// Temporarily set the values to test what would happen
		this.grid[r1][c1] = originalValue2;
		this.grid[r2][c2] = originalValue1;

		try {
			// Find matches in a limited area around the swapped cells
			return this.findMatchesInArea(r1, c1, r2, c2);
		} finally {
			// Restore original values
			this.grid[r2][c2] = originalValue2;
			this.grid[r1][c1] = originalValue1;
		}
	}

	/**
	 * Finds matches in a specific area around two cells to avoid full board scanning.
	 * @param r1 - Row of first cell
	 * @param c1 - Column of first cell
	 * @param r2 - Row of second cell
	 * @param c2 - Column of second cell
	 * @returns Array of matched cells in the area
	 */
	private findMatchesInArea(r1: number, c1: number, r2: number, c2: number): { r: number; c: number }[] {
		const matchedCells = new Set<string>();

		// Determine the bounding box around both cells
		const minR = Math.max(0, Math.min(r1, r2) - 2);
		const maxR = Math.min(this.height - 1, Math.max(r1, r2) + 2);
		const minC = Math.max(0, Math.min(c1, c2) - 2);
		const maxC = Math.min(this.width - 1, Math.max(c1, c2) + 2);

		// Check horizontal matches in the area
		for (let r = minR; r <= maxR; r++) {
			for (let c = minC; c <= maxC - 2; c++) {
				const type = this.grid[r][c];
				if (type && this.grid[r][c + 1] === type && this.grid[r][c + 2] === type) {
					// Add all matched cells to the set
					for (let i = 0; i < 3; i++) {
						matchedCells.add(`${r},${c + i}`);
					}
				}
			}
		}

		// Check vertical matches in the area
		for (let c = minC; c <= maxC; c++) {
			for (let r = minR; r <= maxR - 2; r++) {
				const type = this.grid[r][c];
				if (type && this.grid[r + 1][c] === type && this.grid[r + 2][c] === type) {
					// Add all matched cells to the set
					for (let i = 0; i < 3; i++) {
						matchedCells.add(`${r + i},${c}`);
					}
				}
			}
		}

		return Array.from(matchedCells).map((str) => {
			const [r, c] = str.split(',').map(Number);
			return { r, c };
		});
	}

	/**
	 * Finds all possible moves on the board.
	 * A move is possible if swapping two adjacent pieces creates a match.
	 * @returns Array of possible moves, each with from and to coordinates
	 */
	findPossibleMoves(): { from: { r: number; c: number }; to: { r: number; c: number } }[] {
		const possibleMoves: { from: { r: number; c: number }; to: { r: number; c: number } }[] = [];

		// Check each cell and its neighbors
		for (let r = 0; r < this.height; r++) {
			for (let c = 0; c < this.width; c++) {
				// Check neighbors (right, down)
				const neighbors = [
					{ r: r, c: c + 1 }, // right
					{ r: r + 1, c: c }, // down
				];

				for (const neighbor of neighbors) {
					if (neighbor.r < this.height && neighbor.c < this.width) {
						// Use our optimized testSwap method to check if there are matches after swap
						const matches = this.testSwap(r, c, neighbor.r, neighbor.c);

						// If there are matches, it's a possible move
						if (matches.length > 0) {
							possibleMoves.push({ from: { r, c }, to: neighbor });
						}
					}
				}
			}
		}

		return possibleMoves;
	}

	/**
	 * Swaps two cells in the grid.
	 * @param r1 - Row of first cell
	 * @param c1 - Column of first cell
	 * @param r2 - Row of second cell
	 * @param c2 - Column of second cell
	 */
	swapInGrid(r1: number, c1: number, r2: number, c2: number) {
		const temp = this.grid[r1][c1];
		this.grid[r1][c1] = this.grid[r2][c2];
		this.grid[r2][c2] = temp;
	}

	/**
	 * Gets a random game piece type from the available types.
	 * @returns A randomly selected game piece type
	 */
	getRandomType() {
		return this._types[Math.floor(Math.random() * this._types.length)];
	}

	/**
	 * Fills the board with random pieces, ensuring no initial matches are created.
	 * This method creates a valid starting state for the game.
	 */
	fillRandom() {
		this.reset();

		// Create the grid properly with correct dimensions
		for (let r = 0; r < this.height; r++) {
			const row: (string | null)[] = [];
			for (let c = 0; c < this.width; c++) {
				let randomType: string;
				do {
					randomType = this.getRandomType();
				} while (
					(c >= 2 && row[c - 1] === randomType && row[c - 2] === randomType)
					|| (r >= 2 && this.grid[r - 1][c] === randomType && this.grid[r - 2][c] === randomType)
				);
				row.push(randomType);
			}
			this.state.grid[r] = row;
		}

		// Ensure we don't have initial matches by checking if there are possible moves
		// If no possible moves, refill the board
		for (let attempts = 0; attempts < 10 && !this.hasPossibleMoves(); attempts++) {
			this.fillRandom();
		}
	}

	/**
	 * Applies gravity to the board, dropping pieces down to fill empty spaces.
	 * This simulates the effect of pieces falling after matches are cleared.
	 */
	applyGravity() {
		for (let c = 0; c < this.width; c++) {
			let writeIdx = this.height - 1;
			for (let r = this.height - 1; r >= 0; r--) {
				if (this.grid[r][c] !== null) {
					this.grid[writeIdx][c] = this.grid[r][c];
					if (writeIdx !== r) this.grid[r][c] = null;
					writeIdx--;
				}
			}
		}
	}

	/**
	 * Gets the value of a cell at the specified coordinates.
	 * @param r - Row index
	 * @param c - Column index
	 * @returns The value of the cell (piece type or null)
	 */
	get(r: number, c: number): CellValueType {
		return this.grid[r][c];
	}

	/**
	 * Sets the value of a cell at the specified coordinates.
	 * @param r - Row index
	 * @param c - Column index
	 * @param value - The value to set (piece type or null)
	 */
	set(r: number, c: number, value: CellValueType) {
		this.grid[r][c] = value;
	}

	/**
	 * Clears a cell at the specified coordinates, setting it to null.
	 * @param r - Row index
	 * @param c - Column index
	 */
	clear(r: number, c: number) {
		this.state.grid[r][c] = null;
	}

	/**
	 * Checks if a cell at the specified coordinates is empty.
	 * @param r - Row index
	 * @param c - Column index
	 * @returns True if the cell is empty (null), false otherwise
	 */
	isEmptyCell(r: number, c: number) {
		return this.grid[r][c] === null;
	}

	/**
	 * Fills a specific cell with a random piece type.
	 * @param r - Row index
	 * @param c - Column index
	 */
	fillRandomCell(r: number, c: number) {
		this.state.grid[r][c] = this.getRandomType();
	}

	/**
	 * Shuffles all pieces on the board randomly.
	 * This method randomizes the positions of all existing pieces.
	 */
	shuffle() {
		const items: CellValueType[] = [];
		for (let r = 0; r < this.height; r++) {
			for (let c = 0; c < this.width; c++) {
				items.push(this.state.grid[r][c]);
			}
		}
		for (let i = items.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[items[i], items[j]] = [items[j], items[i]];
		}
		let idx = 0;
		for (let r = 0; r < this.height; r++) {
			for (let c = 0; c < this.width; c++) {
				this.state.grid[r][c] = items[idx++];
			}
		}
	}
}

export { BoardActor, type CellValueType };
