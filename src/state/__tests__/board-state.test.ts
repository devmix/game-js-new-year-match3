import { BoardState } from '@/state';

describe('BoardState', () => {
	const width = 8;
	const height = 8;

	let boardState: BoardState;

	beforeEach(() => {
		boardState = new BoardState(width, height);
	});

	it('should initialize with correct dimensions', () => {
		expect(boardState.width).toBe(width);
		expect(boardState.height).toBe(height);
	});

	it('should reset to empty grid', () => {
		// The reset should create a new empty grid with correct dimensions
		boardState.reset();

		expect(boardState.grid).toHaveLength(height);
		expect(boardState.grid[0]).toHaveLength(width);
	});
});
