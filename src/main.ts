import './styles/index.scss';
import { GameInstance } from '@/actors';
import { en } from '@/i18n';

/**
 * Global window interface extension for the game instance.
 */
declare global {
	interface Window {
		/**
		 * The main game instance.
		 * @example
		 * ```ts
		 * window.game = new GameInstance(gameScene, { i18n: en });
		 * ```
		 */
		game: GameInstance;
	}
}

/**
 * Initializes the game when the DOM content is loaded.
 * Creates a new GameInstance and assigns it to the global window.game variable.
 *
 * @example
 * ```ts
 * document.addEventListener('DOMContentLoaded', () => {
 *   const gameScene = document.getElementById('game-scene');
 *   if (gameScene) {
 *     window.game = new GameInstance(gameScene, {
 *       i18n: en,
 *     });
 *   }
 * });
 * ```
 */
document.addEventListener('DOMContentLoaded', () => {
	const gameScene = document.getElementById('game-scene');
	if (gameScene) {
		window.game = new GameInstance({
			root: gameScene,
			i18n: en,
			winScore: 1000,
		});
	}
});
