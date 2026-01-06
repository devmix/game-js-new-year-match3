import { GameInstance } from '@/actors';

// Basic test to make sure the main entry point is valid
describe('Main Entry Point', () => {
	it('should be able to import GameInstance without errors', () => {
		expect(GameInstance).toBeDefined();
	});
});
