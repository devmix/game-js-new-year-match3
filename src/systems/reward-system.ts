import type { BoardActor } from '@/actors';
import type { GameState } from '@/state';
import type { PowerUpSystem, PowerUpType } from './power-up-system';
import type { RenderSystem } from './render-system';

/**
 * Type definition for score threshold configurations that determine when power-ups are awarded
 */
type ScoreThresholdType = {
	/**
	 * The score threshold that must be reached to award the power-up
	 */
	score: number;

	/**
	 * The type of power-up to award when threshold is reached
	 */
	powerUp: PowerUpType;

	/**
	 * The quantity of power-ups to award when threshold is reached
	 */
	count: number;
};

// Award power-ups for reaching specific score thresholds
const scoreThresholds: ScoreThresholdType[] = [
	{ score: 500, powerUp: 'shuffle', count: 1 },
	{ score: 1000, powerUp: 'bomb', count: 1 },
	{ score: 1500, powerUp: 'moves', count: 1 },
	{ score: 2000, powerUp: 'cleanup', count: 1 },
	{ score: 3000, powerUp: 'shuffle', count: 2 },
	{ score: 5000, powerUp: 'bomb', count: 2 },
];

/**
 * Manages gift drops, score-based rewards, and power-up awards in the game
 */
class RewardSystem {
	/**
	 * The game board instance for accessing tile data
	 */
	private readonly board: BoardActor;

	/**
	 * The power-up system for awarding power-ups to players
	 */
	private readonly powerupSys: PowerUpSystem;

	/**
	 * The render system for displaying visual effects and notifications
	 */
	private readonly renderSys: RenderSystem;

	/**
	 * The game state for tracking score and other game parameters
	 */
	private readonly state: GameState;

	/**
	 * Tracks the number of gifts collected during the current session
	 */
	private sessionGifts: number;

	constructor(powerupSystem: PowerUpSystem, renderSystem: RenderSystem, board: BoardActor, state: GameState) {
		this.board = board;
		this.powerupSys = powerupSystem;
		this.renderSys = renderSystem;
		this.state = state;
		this.sessionGifts = 0;
	}

	/**
	 * Calculate the number of gift drops based on matches and combo steps
	 *
	 * @param matches - Array of match coordinates (row, column)
	 * @param comboStep - Current combo step in the chain
	 * @returns The total number of gifts to drop
	 */
	calculateGiftDrops(matches: { r: number; c: number }[], comboStep: number): number {
		let giftsToAdd = 0;
		const count = matches.length;

		// 1. Basic rules: 4 = 1, 5+ = 2
		if (count >= 5) {
			giftsToAdd = 2;
		} else if (count === 4) {
			giftsToAdd = 1;
		}

		// 2. Combo chain bonus
		if (comboStep > 0) {
			giftsToAdd += 1; // +1 gift for each combo step
		}

		// 3. Gift tile bonus
		const matchedGiftsCount = matches.filter((m) => {
			return this.board.get(m.r, m.c) === '🎁';
		}).length;
		giftsToAdd += matchedGiftsCount; // +1 for each gift tile on board

		return giftsToAdd;
	}

	/**
	 * Animate a gift falling from the top of the screen
	 */
	animateGift(): void {
		const gift = this.renderSys.dropGift();
		setTimeout(() => gift.remove(), 1000);
	}

	/**
	 * Check if score thresholds have been reached and award appropriate power-ups
	 *
	 * @param points - The points earned in the current move
	 */
	checkScoreRewards(points: number): void {
		scoreThresholds.forEach((threshold) => {
			if (this.state.score >= threshold.score && this.state.score - points < threshold.score) {
				// Reached new threshold - award power-up
				this.powerupSys.addPowerUp(threshold.powerUp, threshold.count);

				// Show reward notification
				this.renderSys.showFloatingText(
					`🎁 +${threshold.count} ${this.powerupSys.getPowerUpIcon(threshold.powerUp)}!`,
					130,
					130,
					{
						className: 'floating-text-reward',
						color: '#00ff00',
						fontSize: '1.1rem',
					},
				);

				// Animate power-up reward
				this.powerupSys.animatePowerUpReward(threshold.powerUp);
			}
		});
	}

	/**
	 * Get the current session gifts count
	 *
	 * @returns The number of gifts collected in the current session
	 */
	getSessionGifts(): number {
		return this.sessionGifts;
	}

	/**
	 * Add gifts to the current session count
	 *
	 * @param count - Number of gifts to add to the session
	 */
	addSessionGifts(count: number): void {
		this.sessionGifts += count;
	}

	/**
	 * Reset the session gift counter
	 */
	reset(): void {
		this.sessionGifts = 0;
	}
}

export { RewardSystem, type ScoreThresholdType };
