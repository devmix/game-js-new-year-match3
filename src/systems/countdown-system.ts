/**
 * Countdown system for the game.
 * This class handles the countdown timer logic to show time until next year.
 */
class CountdownSystem {
	/**
	 * HTML elements for displaying the countdown components.
	 */
	private elements: { [key: string]: HTMLElement };

	constructor() {
		this.elements = {
			days: document.getElementById('cd-days')!,
			hours: document.getElementById('cd-hours')!,
			mins: document.getElementById('cd-mins')!,
			secs: document.getElementById('cd-secs')!,
		};
	}

	/**
	 * Initializes the countdown timer functionality.
	 * Sets up the interval to update the countdown every second.
	 *
	 * @returns {void}
	 */
	init() {
		const update = () => {
			const now = new Date();
			const currentYear = now.getFullYear();
			const nextYear = new Date(currentYear + 1, 0, 1);
			const diff = nextYear.getTime() - now.getTime();

			if (diff <= 0) {
				for (const el of Object.values(this.elements)) {
					el.textContent = '00';
				}
				return;
			}

			const d = Math.floor(diff / 1000 / 60 / 60 / 24);
			const h = Math.floor(diff / 1000 / 60 / 60) % 24;
			const m = Math.floor(diff / 1000 / 60) % 60;
			const s = Math.floor(diff / 1000) % 60;

			const fmt = (n: number) => (n < 10 ? `0${n}` : n.toString());

			this.elements.days.textContent = fmt(d);
			this.elements.hours.textContent = fmt(h);
			this.elements.mins.textContent = fmt(m);
			this.elements.secs.textContent = fmt(s);
		};

		setInterval(update, 1000);
		update();
	}
}

export { CountdownSystem };
