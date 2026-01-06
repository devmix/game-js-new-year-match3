import { GameState } from '@/state/game-state';

describe('GameState', () => {
	let gameState: GameState;

	beforeEach(() => {
		gameState = new GameState();
	});

	describe('constructor', () => {
		it('should initialize with default values', () => {
			expect(gameState.score).toBe(0);
			expect(gameState.moves).toBe(20);
			expect(gameState.comboMultiplier).toBe(1);
			expect(gameState.isProcessing).toBe(false);
			expect(gameState.selectedCell).toBeNull();
		});
	});

	describe('score', () => {
		it('should get and set score correctly', () => {
			gameState.score = 100;
			expect(gameState.score).toBe(100);
		});
	});

	describe('moves', () => {
		it('should get and set moves correctly', () => {
			gameState.moves = 5;
			expect(gameState.moves).toBe(5);
		});
	});

	describe('selectedCell', () => {
		it('should get and set selected cell correctly', () => {
			const cell = { r: 1, c: 2 };
			gameState.selectedCell = cell;
			expect(gameState.selectedCell).toEqual(cell);

			gameState.selectedCell = null;
			expect(gameState.selectedCell).toBeNull();
		});
	});

	describe('comboMultiplier', () => {
		it('should get and set combo multiplier correctly', () => {
			gameState.comboMultiplier = 3;
			expect(gameState.comboMultiplier).toBe(3);
		});
	});

	describe('isProcessing', () => {
		it('should get and set isProcessing correctly', () => {
			gameState.isProcessing = true;
			expect(gameState.isProcessing).toBe(true);

			gameState.isProcessing = false;
			expect(gameState.isProcessing).toBe(false);
		});
	});

	describe('reset', () => {
		it('should reset to initial values', () => {
			// Modify some values
			gameState.score = 100;
			gameState.moves = 5;
			gameState.comboMultiplier = 2;
			gameState.isProcessing = true;
			gameState.selectedCell = { r: 1, c: 2 };

			// Reset
			gameState.reset();

			expect(gameState.score).toBe(0);
			expect(gameState.moves).toBe(20);
			expect(gameState.comboMultiplier).toBe(1);
			expect(gameState.isProcessing).toBe(false);
			expect(gameState.selectedCell).toBeNull();
		});
	});
});
