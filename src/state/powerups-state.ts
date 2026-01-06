import type { PowerUpType } from '@/systems';

/**
 * Manages the state of power-ups in the game
 */
class PowerupsState {
	/**
	 * Collection of available power-ups with their counts
	 */
	private _powerUps: Record<PowerUpType, number>;

	/**
	 * Currently active power-up type (null if none active)
	 */
	private _activePowerUp: PowerUpType | null;

	/**
	 * Flag indicating whether power-up mode is currently active
	 */
	private _powerUpMode: boolean;

	constructor() {
		this._powerUps = this.createPowerUps();
		this._activePowerUp = null;
		this._powerUpMode = false;
	}

	/**
	 * Gets the currently active power-up type
	 * @returns The active power-up type or null if none is active
	 */
	get activePowerUp(): PowerUpType | null {
		return this._activePowerUp;
	}

	/**
	 * Gets all available power-ups with their current counts
	 * @returns Record of power-up types and their counts
	 */
	get powerUps(): Record<PowerUpType, number> {
		return this._powerUps;
	}

	/**
	 * Gets whether power-up mode is currently active
	 * @returns True if power-up mode is active, false otherwise
	 */
	get powerUpMode(): boolean {
		return this._powerUpMode;
	}

	/**
	 * Creates initial power-up configuration with default counts
	 * @returns Object containing all power-ups with their starting counts
	 */
	private createPowerUps() {
		return {
			shuffle: 3,
			bomb: 2,
			cleanup: 1,
			moves: 1,
		};
	}

	/**
	 * Resets the power-up state to initial values
	 */
	reset() {
		this._powerUps = this.createPowerUps();
		this._activePowerUp = null;
		this._powerUpMode = false;
	}

	/**
	 * Gets the count of a specific power-up type
	 * @param type The power-up type to query
	 * @returns The current count of the specified power-up type
	 */
	countOf(type: PowerUpType): number {
		return this._powerUps[type];
	}

	/**
	 * Activates a power-up, marking it as currently active
	 * @param type The power-up type to activate
	 */
	activate(type: PowerUpType) {
		this._activePowerUp = type;
		this._powerUpMode = true;
	}

	/**
	 * Uses a power-up, decrementing its count
	 * @param type The power-up type to use
	 */
	use(type: PowerUpType) {
		this._powerUps[type]--;
	}

	/**
	 * Deactivates the currently active power-up
	 */
	deactivate() {
		this._activePowerUp = null;
		this._powerUpMode = false;
	}
}

export { PowerupsState };
