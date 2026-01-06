import type { BoardActor } from '@/actors';
import type { GameInstance } from '@/actors/game-instance';
import { type GameState, PowerupsState } from '@/state';
import type { RenderSystem } from './render-system';
import type { StatisticsSystem } from './statistics-system';

/**
 * Type representing available power-up types in the game.
 * Each power-up has a specific effect on gameplay:
 * - shuffle: Randomly shuffles all board elements
 * - bomb: Clears a 3x3 area around selected cell
 * - cleanup: Removes all instances of the rarest gem type
 * - moves: Adds bonus moves to player's move count
 */
type PowerUpType = 'shuffle' | 'bomb' | 'cleanup' | 'moves';

/**
 * System responsible for managing power-ups in the game.
 * Handles activation, usage, display, and effects of various power-ups.
 */
class PowerUpSystem {
	/**
	 * Reference to the main game instance
	 */
	private readonly game: GameInstance;

	/**
	 * Internationalization dictionary for UI text
	 */
	private readonly i18n: Record<string, string>;

	/**
	 * Statistics system for tracking power-up usage
	 */
	private readonly statsSys: StatisticsSystem;

	/**
	 * Render system for UI updates and animations
	 */
	private readonly renderSys: RenderSystem;

	/**
	 * Game board reference for board operations
	 */
	private readonly board: BoardActor;

	/**
	 * Current game state
	 */
	private readonly gameState: GameState;

	/**
	 * Power-ups state for tracking available and active power-ups
	 */
	private readonly state: PowerupsState;

	/**
	 * DOM elements for power-up UI display
	 */
	private powerUpElements: any;

	constructor(
		game: GameInstance,
		statsSystem: StatisticsSystem,
		renderSystem: RenderSystem,
		board: BoardActor,
		state: GameState,
		i18n: Record<string, string>,
	) {
		this.game = game;
		this.i18n = i18n;
		this.statsSys = statsSystem;
		this.renderSys = renderSystem;
		this.board = board;
		this.gameState = state;
		this.state = new PowerupsState();
	}

	/**
	 * Initializes the power-up system by setting up event listeners and UI elements
	 */
	init() {
		this.state.reset();
		this.powerUpElements = {};

		const powerUps = this.state.powerUps;

		for (const type of Object.keys(powerUps)) {
			this.powerUpElements[type] = {
				item: this.game.getRoot().querySelector(`[data-powerup="${type}"]`) as HTMLElement,
				count: this.game.getRoot().querySelector(`#${type}-count`) as HTMLElement,
				icon: this.game.getRoot().querySelector(`#${type}-icon`)?.textContent || '?',
			};
		}

		// Add event handlers for power-up buttons
		for (const type of Object.keys(powerUps)) {
			const element = this.powerUpElements[type].item;
			if (element) {
				element.addEventListener('click', () => this.activatePowerUp(type as PowerUpType));
			}
		}

		// Add handler for board in power-up mode
		this.renderSys.boardElement.addEventListener('click', (e) => {
			if (this.state.powerUpMode && (e.target as HTMLElement)?.classList?.contains('cell')) {
				this.handlePowerUpClick(e.target as HTMLElement);
			}
		});

		// Add handler for cancelling power-up mode
		document.addEventListener('keydown', (e) => {
			if (e.key === 'Escape' && this.state.powerUpMode) {
				this.deactivatePowerUp();
				this.renderSys.showToast(this.i18n.powerUpCancelled);
			}
		});

		this.updatePowerUpDisplay();
	}

	/**
	 * Gets the DOM element for a specific power-up type
	 * @param type Power-up type to retrieve element for
	 * @returns HTMLElement for the specified power-up or null if not found
	 */
	getPowerUpElement(type: PowerUpType) {
		return this.powerUpElements[type]?.item;
	}

	/**
	 * Gets the count display element for a specific power-up type
	 * @param type Power-up type to retrieve count element for
	 * @returns HTMLElement for the count display or null if not found
	 */
	getPowerUpCountElement(type: PowerUpType) {
		return this.powerUpElements[type]?.count;
	}

	/**
	 * Resets all power-ups to their initial state
	 */
	reset() {
		this.state.reset();
		this.updatePowerUpDisplay();
	}

	/**
	 * Activates a power-up, putting the game in power-up mode
	 * @param type Power-up type to activate
	 */
	activatePowerUp(type: PowerUpType) {
		if (this.state.countOf(type) <= 0 || this.gameState.isProcessing) return;

		this.state.activate(type);

		// Add power-up mode class to game board
		this.renderSys.addBoardClasses('power-up-mode', `${type}-mode`);

		// Visual feedback
		Object.keys(this.powerUpElements).forEach((powerUpType) => {
			const element = this.powerUpElements[powerUpType].item;
			if (powerUpType === type) {
				element?.classList.add('active');
			} else {
				element?.classList.remove('active');
			}
		});
	}

	/**
	 * Handles click events on the game board when in power-up mode
	 * @param cellElement The clicked cell element
	 */
	handlePowerUpClick(cellElement: HTMLElement) {
		if (!this.state.activePowerUp || this.gameState.isProcessing) return;

		const r = parseInt(cellElement.dataset.r!, 10);
		const c = parseInt(cellElement.dataset.c!, 10);

		this.usePowerUp(this.state.activePowerUp, r, c);
		this.deactivatePowerUp();
	}

	/**
	 * Uses a power-up at the specified board coordinates
	 * @param type Power-up type to use
	 * @param r Row coordinate where power-up is applied
	 * @param c Column coordinate where power-up is applied
	 */
	usePowerUp(type: PowerUpType, r: number, c: number) {
		if (this.state.countOf(type) <= 0) {
			return;
		}

		this.state.use(type);
		this.updatePowerUpDisplay();

		// Отслеживаем использование усилений в статистике
		this.statsSys.updatePowerUpUsage(type);

		switch (type) {
			case 'shuffle':
				this.useShufflePowerUp();
				break;
			case 'bomb':
				this.useBombPowerUp(r, c);
				break;
			case 'cleanup':
				this.useClearPowerUp();
				break;
			case 'moves':
				this.useMovesPowerUp();
				break;
		}

		// Анимация эффекта
		this.showPowerUpEffect(type);
	}

	/**
	 * Executes the shuffle power-up effect
	 */
	useShufflePowerUp() {
		this.game.shuffleBoard();
	}

	/**
	 * Executes the bomb power-up effect at specified coordinates
	 * @param centerR Row coordinate of bomb center
	 * @param centerC Column coordinate of bomb center
	 */
	useBombPowerUp(centerR: number, centerC: number) {
		const affectedCells: { r: number; c: number }[] = [];

		// Clear 3x3 area around selected cell
		for (let r = Math.max(0, centerR - 1); r <= Math.min(this.board.height - 1, centerR + 1); r++) {
			for (let c = Math.max(0, centerC - 1); c <= Math.min(this.board.width - 1, centerC + 1); c++) {
				if (!this.board.isEmptyCell(r, c)) {
					affectedCells.push({ r, c });
					this.board.clear(r, c);
				}
			}
		}

		// Explosion animation
		this.animateBombExplosion(centerR, centerC);

		// Handle matches and gravity
		setTimeout(() => {
			this.board.applyGravity();
			this.game.refillBoard();
			this.game.renderBoard();

			// Check for new matches
			setTimeout(() => {
				const newMatches = this.board.findMatches();
				if (newMatches.length > 0) {
					this.gameState.isProcessing = true;
					this.game.processMatches(newMatches);
				} else {
					this.gameState.isProcessing = false;
				}
			}, 200);
		}, 300);

		// Bomb points
		const bombPoints = affectedCells.length * 25;
		this.gameState.score += bombPoints;
		this.game.updateUI();

		// Show points
		const centerCell = this.game.getCellElement(centerR, centerC);
		if (centerCell) {
			const rect = centerCell.getBoundingClientRect();
			const boardRect = this.renderSys.getBoardRect();
			const x = rect.left - boardRect.left + rect.width / 2;
			const y = rect.top - boardRect.top;
			this.renderSys.showFloatingText(`${this.powerUpElements.bomb.icon} +${bombPoints}`, x, y, {
				className: 'floating-text-bomb',
				color: '#ff6b6b',
				fontSize: '1.2rem',
				delay: 2000,
			});
		}
	}

	/**
	 * Executes the cleanup power-up effect
	 */
	useClearPowerUp() {
		const typeCounts: { [key: string]: number } = {};

		// Count each type
		for (let r = 0; r < this.board.height; r++) {
			for (let c = 0; c < this.board.width; c++) {
				const type = this.board.get(r, c);
				if (type) {
					typeCounts[type] = (typeCounts[type] || 0) + 1;
				}
			}
		}

		// Find rarest type
		let rarestType: string | null = null;
		let minCount = Infinity;
		Object.entries(typeCounts).forEach(([type, count]) => {
			if (count < minCount) {
				minCount = count;
				rarestType = type;
			}
		});

		if (rarestType) {
			// Remove all cells of this type
			const cleanupCells: { r: number; c: number }[] = [];
			for (let r = 0; r < this.board.height; r++) {
				for (let c = 0; c < this.board.width; c++) {
					if (this.board.get(r, c) === rarestType) {
						cleanupCells.push({ r, c });
						this.board.clear(r, c);
					}
				}
			}

			// Cleanup animation
			this.animateCleanupEffect(rarestType);

			// Handle gravity
			setTimeout(() => {
				this.board.applyGravity();
				this.game.refillBoard();
				this.game.renderBoard();

				// Check for new matches
				setTimeout(() => {
					const newMatches = this.board.findMatches();
					if (newMatches.length > 0) {
						this.gameState.isProcessing = true;
						this.game.processMatches(newMatches);
					} else {
						this.gameState.isProcessing = false;
					}
				}, 200);
			}, 300);

			// cleanup points
			const cleanupPoints = cleanupCells.length * 50;
			this.gameState.score += cleanupPoints;
			this.game.updateUI();

			// Show points
			this.renderSys.showFloatingText(`${this.powerUpElements.cleanup.icon} +${cleanupPoints}`, 130, 130, {
				className: 'floating-text-cleanup',
				color: '#ff69b4',
				fontSize: '1.2rem',
				delay: 2000,
			});
		}
	}

	/**
	 * Executes the moves power-up effect
	 */
	useMovesPowerUp() {
		const bonusMoves = 5;
		this.gameState.moves += bonusMoves;
		this.game.updateUI();

		// Show bonus moves
		this.renderSys.showFloatingText(
			`${this.powerUpElements.moves.icon} +${bonusMoves} ${this.i18n.bonusMoves}!`,
			130,
			130,
			{
				className: 'floating-text-moves',
				color: '#ffd700',
				fontSize: '1.1rem',
				delay: 2000,
			},
		);
	}

	/**
	 * Deactivates the current power-up and exits power-up mode
	 */
	deactivatePowerUp() {
		this.state.deactivate();

		// Remove power-up mode classes from game board
		this.renderSys.removeBoardClasses('power-up-mode', 'bomb-mode', 'cleanup-mode', 'shuffle-mode', 'moves-mode');

		// Remove active state
		Object.keys(this.powerUpElements).forEach((type) => {
			this.powerUpElements[type].item?.classList.remove('active');
		});
	}

	/**
	 * Updates the display of all power-up counts in the UI
	 */
	updatePowerUpDisplay() {
		const powerUps = this.state.powerUps;
		for (const type of Object.keys(powerUps)) {
			const countElement = this.powerUpElements[type].count;
			const itemElement = this.powerUpElements[type].item;

			if (countElement) {
				countElement.textContent = powerUps[type as PowerUpType].toString();
			}

			if (itemElement) {
				if (powerUps[type as PowerUpType] <= 0) {
					itemElement.classList.add('disabled');
				} else {
					itemElement.classList.remove('disabled');
				}
			}
		}
	}

	/**
	 * Shows visual effect animation for using a power-up
	 * @param type Power-up type to show effect for
	 */
	showPowerUpEffect(type: string) {
		const effect = document.createElement('div');
		effect.classList.add('power-up-effect');

		const activeElement = this.powerUpElements[type].item;
		if (activeElement) {
			activeElement.appendChild(effect);
			setTimeout(() => effect.remove(), 500);
		}
	}

	/**
	 * Animates the bomb explosion effect at specified coordinates
	 * @param centerR Row coordinate of explosion center
	 * @param centerC Column coordinate of explosion center
	 */
	animateBombExplosion(centerR: number, centerC: number) {
		// Create visual explosion effect
		for (let r = Math.max(0, centerR - 1); r <= Math.min(this.board.height - 1, centerR + 1); r++) {
			for (let c = Math.max(0, centerC - 1); c <= Math.min(this.board.width - 1, centerC + 1); c++) {
				const cell = this.game.getCellElement(r, c);
				if (cell) {
					cell.style.animation = 'pop 0.5s ease-out';
					setTimeout(() => {
						cell.style.animation = '';
					}, 500);
				}
			}
		}
	}

	/**
	 * Animates the cleanup effect for removing cells of a specific type
	 * @param targetType Type of gems to remove with cleanup effect
	 */
	animateCleanupEffect(targetType: string) {
		// Animation for removing all targetType cells
		for (let r = 0; r < this.board.height; r++) {
			for (let c = 0; c < this.board.width; c++) {
				if (this.board.get(r, c) === targetType) {
					const cell = this.game.getCellElement(r, c);
					if (cell) {
						cell.style.animation = 'pop 0.3s ease-out';
						setTimeout(() => {
							cell.style.animation = '';
						}, 300);
					}
				}
			}
		}
	}

	/**
	 * Adds power-ups to the player's inventory
	 * @param type Power-up type to add
	 * @param count Number of power-ups to add (default: 1)
	 */
	addPowerUp(type: PowerUpType, count: number = 1): void {
		const powerUps = this.state.powerUps;
		if (Object.hasOwn(powerUps, type)) {
			powerUps[type] += count;
			this.updatePowerUpDisplay();
		}
	}

	/**
	 * Animates a power-up reward notification
	 * @param type Power-up type to animate
	 */
	animatePowerUpReward(type: PowerUpType): void {
		const element = this.getPowerUpElement(type);
		if (element) {
			element.style.animation = 'powerUpPulse 0.5s ease-out';
			setTimeout(() => {
				element.style.animation = '';
			}, 500);
		}
	}

	/**
	 * Gets the icon character for a power-up type
	 * @param type Power-up type to get icon for
	 * @returns Icon character for the specified power-up type
	 */
	getPowerUpIcon(type: string): string {
		const powerUpIcons: { [key: string]: string } = {
			shuffle: '🔀',
			bomb: '💣',
			cleanup: '🧹',
			moves: '➕',
		};
		return powerUpIcons[type] || '?';
	}
}

export { PowerUpSystem, type PowerUpType };
