import { PowerupsState } from '@/state/powerups-state';
import type { PowerUpType } from '@/systems';

describe('PowerupsState', () => {
	let powerupsState: PowerupsState;

	beforeEach(() => {
		powerupsState = new PowerupsState();
	});

	describe('constructor', () => {
		it('should initialize with default power-ups', () => {
			expect(powerupsState.powerUps).toEqual({
				shuffle: 3,
				bomb: 2,
				cleanup: 1,
				moves: 1,
			});
			expect(powerupsState.activePowerUp).toBeNull();
			expect(powerupsState.powerUpMode).toBe(false);
		});
	});

	describe('powerUps', () => {
		it('should return all available power-ups with their counts', () => {
			const powerUps = powerupsState.powerUps;
			expect(powerUps.shuffle).toBe(3);
			expect(powerUps.bomb).toBe(2);
			expect(powerUps.cleanup).toBe(1);
			expect(powerUps.moves).toBe(1);
		});
	});

	describe('activePowerUp', () => {
		it('should return null when no power-up is active', () => {
			expect(powerupsState.activePowerUp).toBeNull();
		});

		it('should return the active power-up type', () => {
			const type: PowerUpType = 'shuffle';
			powerupsState.activate(type);
			expect(powerupsState.activePowerUp).toBe(type);
		});
	});

	describe('powerUpMode', () => {
		it('should be false when no power-up is active', () => {
			expect(powerupsState.powerUpMode).toBe(false);
		});

		it('should be true when a power-up is activated', () => {
			const type: PowerUpType = 'bomb';
			powerupsState.activate(type);
			expect(powerupsState.powerUpMode).toBe(true);
		});
	});

	describe('countOf', () => {
		it('should return the count of a specific power-up type', () => {
			expect(powerupsState.countOf('shuffle')).toBe(3);
			expect(powerupsState.countOf('bomb')).toBe(2);
			expect(powerupsState.countOf('cleanup')).toBe(1);
			expect(powerupsState.countOf('moves')).toBe(1);
		});
	});

	describe('activate', () => {
		it('should activate a power-up and set power-up mode to true', () => {
			const type: PowerUpType = 'cleanup';
			powerupsState.activate(type);

			expect(powerupsState.activePowerUp).toBe(type);
			expect(powerupsState.powerUpMode).toBe(true);
		});
	});

	describe('use', () => {
		it('should decrement the count of a power-up when used', () => {
			expect(powerupsState.countOf('shuffle')).toBe(3);

			powerupsState.use('shuffle');
			expect(powerupsState.countOf('shuffle')).toBe(2);

			powerupsState.use('shuffle');
			expect(powerupsState.countOf('shuffle')).toBe(1);
		});
	});

	describe('deactivate', () => {
		it('should deactivate the currently active power-up', () => {
			// Activate a power-up first
			const type: PowerUpType = 'bomb';
			powerupsState.activate(type);

			expect(powerupsState.activePowerUp).toBe(type);
			expect(powerupsState.powerUpMode).toBe(true);

			// Deactivate it
			powerupsState.deactivate();

			expect(powerupsState.activePowerUp).toBeNull();
			expect(powerupsState.powerUpMode).toBe(false);
		});
	});

	describe('reset', () => {
		it('should reset to initial values', () => {
			// Modify some values
			powerupsState.activate('shuffle');
			powerupsState.use('shuffle');

			// Reset
			powerupsState.reset();

			expect(powerupsState.powerUps).toEqual({
				shuffle: 3,
				bomb: 2,
				cleanup: 1,
				moves: 1,
			});
			expect(powerupsState.activePowerUp).toBeNull();
			expect(powerupsState.powerUpMode).toBe(false);
		});
	});
});
