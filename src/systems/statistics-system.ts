import type { PowerUpType } from '@/systems/power-up-system';

/**
 * Type representing the structure of game statistics
 */
type StatisticsType = {
	/** The highest score achieved in the game */
	highScore: number;
	/** The total count of games won */
	wins: number;
	/** The total count of all games played */
	gamesPlayed: number;
	/** The cumulative count of gifts collected across all games */
	totalGifts: number;
	/** Object containing counts of each power-up type used */
	powerUpsUsed: {
		/** Number of shuffle power-ups used */
		shuffle: number;
		/** Number of bomb power-ups used */
		bomb: number;
		/** Number of cleanup power-ups used */
		cleanup: number;
		/** Number of moves power-ups used */
		moves: number;
	};
};

/**
 * Statistics system for the match-3 game
 * Manages game statistics including high scores, wins, games played, gifts collected,
 * and power-up usage tracking.
 */
class StatisticsSystem {
	/**
	 * Game statistics data structure
	 * @private
	 */
	private readonly stats: StatisticsType;

	constructor() {
		this.stats = this.loadStats();
	}

	/**
	 * Load statistics from localStorage
	 * @returns The loaded statistics object or default structure if none found
	 */
	loadStats(): {
		highScore: number;
		wins: number;
		gamesPlayed: number;
		totalGifts: number;
		powerUpsUsed: {
			shuffle: number;
			bomb: number;
			cleanup: number;
			moves: number;
		};
	} {
		const data = localStorage.getItem('tb_xmas_game_stats');
		if (data) {
			return JSON.parse(data);
		}
		return {
			highScore: 0,
			wins: 0,
			gamesPlayed: 0,
			totalGifts: 0,
			powerUpsUsed: {
				shuffle: 0,
				bomb: 0,
				cleanup: 0,
				moves: 0,
			},
		};
	}

	/**
	 * Save statistics to localStorage
	 */
	saveStats(): void {
		localStorage.setItem('tb_xmas_game_stats', JSON.stringify(this.stats));
	}

	/**
	 * Get the current high score
	 * @returns The highest score achieved in the game
	 */
	getHighScore(): number {
		return this.stats.highScore;
	}

	/**
	 * Get the number of games won
	 * @returns The total count of won games
	 */
	getWins(): number {
		return this.stats.wins;
	}

	/**
	 * Get the total number of games played
	 * @returns The total count of all games played
	 */
	getGamesPlayed(): number {
		return this.stats.gamesPlayed;
	}

	/**
	 * Get the total number of gifts collected
	 * @returns The cumulative count of gifts collected across all games
	 */
	getTotalGifts(): number {
		return this.stats.totalGifts;
	}

	/**
	 * Get power-up usage statistics
	 * @returns Object containing counts of each power-up type used
	 */
	getPowerUpsUsed(): {
		shuffle: number;
		bomb: number;
		cleanup: number;
		moves: number;
	} {
		return this.stats.powerUpsUsed;
	}

	/**
	 * Update statistics after game completion
	 * @param score The final score achieved in the game
	 * @param isWin Boolean indicating if the game was won
	 * @param sessionGifts The number of gifts collected in this game session
	 */
	updateGameStats(score: number, isWin: boolean, sessionGifts: number): void {
		this.stats.gamesPlayed++;

		if (isWin) {
			this.stats.wins++;
		}

		if (score > this.stats.highScore) {
			this.stats.highScore = score;
		}

		// Save gifts
		this.stats.totalGifts += sessionGifts;

		// Save power-up statistics
		if (!this.stats.powerUpsUsed) {
			this.stats.powerUpsUsed = {
				shuffle: 0,
				bomb: 0,
				cleanup: 0,
				moves: 0,
			};
		}

		this.saveStats();
	}

	/**
	 * Update power-up usage statistics
	 * @param type The type of power-up used (shuffle, bomb, cleanup, moves)
	 */
	updatePowerUpUsage(type: PowerUpType): void {
		const used = this.stats.powerUpsUsed;
		if (used && Object.hasOwn(used, type)) {
			used[type]++;
			this.saveStats();
		}
	}
}

export { StatisticsSystem };
