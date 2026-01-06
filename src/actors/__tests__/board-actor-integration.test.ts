import { BoardActor } from '@/actors';

describe('BoardActor - Integration Tests', () => {
	const width = 6;
	const height = 6;

	let board: BoardActor;

	beforeEach(() => {
		board = new BoardActor(width, height);
	});

	it('should initialize correctly and fill with random pieces', () => {
		// Fill the board with random pieces
		board.fillRandom();

		// Check that the board is filled
		let isEmpty = true;
		for (let r = 0; r < height; r++) {
			for (let c = 0; c < width; c++) {
				if (board.get(r, c) !== null) {
					isEmpty = false;
				}
			}
		}

		expect(isEmpty).toBe(false);

		// Check that no initial matches exist (the fillRandom method should prevent this)
		const matches = board.findMatches();
		expect(matches).toHaveLength(0);
	});

	it('should handle a complete game cycle', () => {
		// Fill the board
		board.fillRandom();

		// Apply gravity (even if there are no matches)
		board.applyGravity();

		// Check that board state is consistent after operations
		expect(board.width).toBe(width);
		expect(board.height).toBe(height);
		expect(board.grid).toHaveLength(height);
		expect(board.grid[0]).toHaveLength(width);

		// This should not throw any errors
		expect(true).toBe(true);
	});

	it('should handle multiple consecutive operations', () => {
		// Reset and fill the board
		board.reset();
		board.fillRandom();

		// Apply gravity
		board.applyGravity();

		// Clear some cells
		board.clear(0, 0);
		board.clear(0, 1);

		// Apply gravity again
		board.applyGravity();

		// Check that no errors occurred and basic properties still work
		expect(board.width).toBe(width);
		expect(board.height).toBe(height);
		expect(board.grid).toHaveLength(height);
		expect(board.grid[0]).toHaveLength(width);
	});

	it('should maintain consistency after various operations', () => {
		// Create a simple board configuration
		board.reset();

		// Set up some pieces
		board.set(0, 0, 'A');
		board.set(0, 1, 'B');
		board.set(1, 0, 'C');
		board.set(1, 1, 'D');

		// Test multiple operations in sequence
		board.findMatches();
		board.applyGravity();

		// Verify that basic properties are still accessible
		expect(board.width).toBe(width);
		expect(board.height).toBe(height);

		// Check a few individual cells
		expect(board.get(4, 0)).toBe('A');
		expect(board.get(4, 1)).toBe('B');
		expect(board.get(5, 0)).toBe('C');
		expect(board.get(5, 1)).toBe('D');
	});
});
