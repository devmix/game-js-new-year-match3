class Match3Game {
    constructor(root, config) {
        this.root = root;
        this.i18n = config.i18n || {};

        this.width = 7;
        this.height = 7;
        this.types = ['🎄', '🎁', '⭐', '🔔', '🧤', '🔥'];
        this.boardElement = this.root.querySelector('#board');
        this.scoreElement = this.root.querySelector('#score');
        this.movesElement = this.root.querySelector('#moves');
        this.giftBoxesElement = this.root.querySelector('#giftBoxes');
        this.gameWidgetElement = this.root.querySelector('#gameWidget');
        this.highScoreDisplay = this.root.querySelector('#highScoreDisplay');

        this.expanded = false;

        // Модальное окно элементы
        this.modalElement = this.root.querySelector('#gameOverModal');
        this.modalTitle = this.root.querySelector('#modalTitle');
        this.finalScoreElement = this.root.querySelector('#finalScore');
        this.modalHighScoreElement = this.root.querySelector('#modalHighScore');
        this.statWinsElement = this.root.querySelector('#statWins');
        this.statGamesElement = this.root.querySelector('#statGames');
        this.statGiftsCollectedElement = this.root.querySelector('#statGiftsCollected');
        this.statTotalGiftsElement = this.root.querySelector('#statTotalGifts');

        this.toastElement = this.root.querySelector('#toast');
        this.giftQueue = this.root.querySelector('#giftQueue');

        this.grid = [];
        this.score = 0;
        this.moves = 20;
        this.selectedCell = null;
        this.isProcessing = false;
        this.comboMultiplier = 1;

        // Drag and drop state
        this.draggedCell = null;
        this.draggedElement = null;
        this.isDragging = false;

        // Hint system state
        this.hintTimer = null;
        this.hintTimeout = 10000; // 10 seconds
        this.hintCells = [];

        // Счетчики подарков
        this.sessionGifts = 0; // За текущую игру

        // Статистика
        this.stats = this.loadStats();

        this.init();
        this.startGame();
    }

    loadStats() {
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
                rainbow: 0,
                moves: 0
            }
        };
    }

    saveStats() {
        localStorage.setItem('tb_xmas_game_stats', JSON.stringify(this.stats));
        this.highScoreDisplay.textContent = this.stats.highScore;
    }

    init() {
        this.initCountdown();
        this.initHintSystem();
        this.initPowerUpSystem();

        // Добавляем обработчик для отмены режима усиления
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.powerUpMode) {
                this.deactivatePowerUp();
                this.showToast('Режим усиления отменен');
            }
        });
    }

    startGame() {
        this.score = 0;
        this.moves = 20;
        this.comboMultiplier = 1;
        this.sessionGifts = 0; // Сброс локального счетчика
        this.isProcessing = false;
        this.selectedCell = null;
        this.modalElement.classList.remove('active');

        // Reset drag state
        this.resetDragState();

        // Reset hint system
        this.resetHintSystem();

        // Reset power-up system
        this.resetPowerUps();

        this.highScoreDisplay.textContent = this.stats.highScore;
        this.updateUI();

        this.createBoard();
    }

    createBoard() {
        this.boardElement.innerHTML = '';
        this.grid = [];
        for (let r = 0; r < this.height; r++) {
            let row = [];
            for (let c = 0; c < this.width; c++) {
                let randomType;
                do {
                    randomType = this.getRandomType();
                } while (
                    (c >= 2 && row[c - 1] === randomType && row[c - 2] === randomType) ||
                    (r >= 2 && this.grid[r - 1][c] === randomType && this.grid[r - 2][c] === randomType)
                    );
                row.push(randomType);
            }
            this.grid.push(row);
        }
        if (!this.hasPossibleMoves()) {
            this.createBoard();
        } else {
            this.renderBoard();
        }
    }

    renderBoard() {
        this.boardElement.innerHTML = '';
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.r = r;
                cell.dataset.c = c;
                cell.textContent = this.grid[r][c];

                // Click handler for existing functionality
                cell.addEventListener('click', () => this.handleCellClick(r, c));

                // Drag and drop event handlers
                cell.addEventListener('mousedown', (e) => this.handleMouseDown(e, r, c));
                cell.addEventListener('mouseenter', (e) => this.handleMouseEnter(e, r, c));
                cell.addEventListener('mouseup', (e) => this.handleMouseUp(e, r, c));

                // Prevent default drag behavior
                cell.draggable = false;
                cell.addEventListener('dragstart', (e) => e.preventDefault());

                this.boardElement.appendChild(cell);
            }
        }

        // Add global mouse up handler to handle drops outside cells
        document.addEventListener('mouseup', this.handleGlobalMouseUp.bind(this));
    }

    getRandomType() {
        return this.types[Math.floor(Math.random() * this.types.length)];
    }

    // Drag and drop event handlers
    handleMouseDown(e, r, c) {
        if (this.isProcessing || this.moves <= 0) return;

        e.preventDefault();
        this.isDragging = true;
        this.draggedCell = {r, c};
        this.draggedElement = e.target;

        // Add visual feedback for dragging
        this.draggedElement.classList.add('dragging');
        this.draggedElement.style.cursor = 'grabbing';
        this.draggedElement.style.zIndex = '10';
        this.draggedElement.style.transform = 'scale(1.1)';
    }

    handleMouseEnter(e, r, c) {
        if (!this.isDragging || !this.draggedCell) return;

        // Check if this is an adjacent cell
        const dr = Math.abs(this.draggedCell.r - r);
        const dc = Math.abs(this.draggedCell.c - c);

        if (dr + dc === 1) {
            // Highlight the target cell
            e.target.classList.add('drag-target');
        }
    }

    handleMouseUp(e, r, c) {
        if (!this.isDragging || !this.draggedCell) return;

        e.preventDefault();

        // Check if this is an adjacent cell
        const dr = Math.abs(this.draggedCell.r - r);
        const dc = Math.abs(this.draggedCell.c - c);

        if (dr + dc === 1) {
            // Perform the swap
            this.swapCells(this.draggedCell.r, this.draggedCell.c, r, c);
        }

        // Reset drag state
        this.resetDragState();
    }

    handleGlobalMouseUp(e) {
        if (!this.isDragging) return;

        // If mouse is released outside the board, reset drag state
        if (!e.target.closest('.cell')) {
            this.resetDragState();
        }
    }

    resetDragState() {
        if (this.draggedElement) {
            this.draggedElement.classList.remove('dragging');
            this.draggedElement.style.cursor = '';
            this.draggedElement.style.zIndex = '';
            this.draggedElement.style.transform = '';
        }

        // Remove all drag-target classes
        document.querySelectorAll('.drag-target').forEach(cell => {
            cell.classList.remove('drag-target');
        });

        this.isDragging = false;
        this.draggedCell = null;
        this.draggedElement = null;
    }

    handleCellClick(r, c) {
        if (this.isProcessing || this.moves <= 0) return;
        const clickedEl = this.getCellElement(r, c);
        if (!this.selectedCell) {
            this.selectCell(r, c, clickedEl);
            return;
        }
        if (this.selectedCell.r === r && this.selectedCell.c === c) {
            this.deselectCell();
            return;
        }
        const dr = Math.abs(this.selectedCell.r - r);
        const dc = Math.abs(this.selectedCell.c - c);
        if (dr + dc === 1) {
            this.swapCells(this.selectedCell.r, this.selectedCell.c, r, c);
            this.deselectCell();
        } else {
            this.deselectCell();
            this.selectCell(r, c, clickedEl);
        }
    }

    selectCell(r, c, el) {
        this.selectedCell = {r, c};
        el.classList.add('selected');
    }

    deselectCell() {
        if (this.selectedCell) {
            const el = this.getCellElement(this.selectedCell.r, this.selectedCell.c);
            if (el) el.classList.remove('selected');
            this.selectedCell = null;
        }
    }

    getCellElement(r, c) {
        return this.boardElement.children[r * this.width + c];
    }

    async swapCells(r1, c1, r2, c2) {
        this.isProcessing = true;

        // Reset drag state before processing
        this.resetDragState();

        let temp = this.grid[r1][c1];
        this.grid[r1][c1] = this.grid[r2][c2];
        this.grid[r2][c2] = temp;
        this.renderBoard();
        await this.wait(200);
        const matches = this.findMatches();
        if (matches.length > 0) {
            this.comboMultiplier = 1;
            this.moves--;
            this.updateUI();
            await this.processMatches(matches);
            if (this.moves > 0) this.checkDeadlock();
        } else {
            temp = this.grid[r1][c1];
            this.grid[r1][c1] = this.grid[r2][c2];
            this.grid[r2][c2] = temp;
            const el1 = this.getCellElement(r1, c1);
            const el2 = this.getCellElement(r2, c2);
            el1.style.backgroundColor = 'rgba(255, 0, 0, 0.3)';
            el2.style.backgroundColor = 'rgba(255, 0, 0, 0.3)';
            await this.wait(300);
            this.renderBoard();
            this.isProcessing = false;
        }
    }

    findMatches() {
        let matchedCells = new Set();
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width - 2; c++) {
                let type = this.grid[r][c];
                if (type && this.grid[r][c + 1] === type && this.grid[r][c + 2] === type) {
                    matchedCells.add(`${r},${c}`);
                    matchedCells.add(`${r},${c + 1}`);
                    matchedCells.add(`${r},${c + 2}`);
                }
            }
        }
        for (let c = 0; c < this.width; c++) {
            for (let r = 0; r < this.height - 2; r++) {
                let type = this.grid[r][c];
                if (type && this.grid[r + 1][c] === type && this.grid[r + 2][c] === type) {
                    matchedCells.add(`${r},${c}`);
                    matchedCells.add(`${r + 1},${c}`);
                    matchedCells.add(`${r + 2},${c}`);
                }
            }
        }
        return Array.from(matchedCells).map(str => {
            const [r, c] = str.split(',').map(Number);
            return {r, c};
        });
    }

    // --- Логика подсчета подарков ---
    calculateGiftDrops(matches, comboStep) {
        let giftsToAdd = 0;
        const count = matches.length;

        // 1. Базовые правила: 4 = 1, 5+ = 2
        if (count >= 5) {
            giftsToAdd = 2;
        } else if (count === 4) {
            giftsToAdd = 1;
        }

        // 2. Бонус за цепочки (комбо)
        // comboStep: 0 - первое совпадение в ходу, 1 - второе и т.д.
        if (comboStep > 0) {
            giftsToAdd += 1; // +1 подарок за каждый шаг цепочки
        }

        // 3. Бонус за содержание (если совпали подарки на поле)
        const matchedGiftsCount = matches.filter(m => this.grid[m.r][m.c] === '🎁').length;
        giftsToAdd += matchedGiftsCount; // +1 за каждый подарочный шар на поле

        return giftsToAdd;
    }

    animateGift() {
        const gift = document.createElement('div');
        gift.classList.add('falling-gift');
        gift.textContent = '🎁';
        const leftPos = Math.random() * 80;
        gift.style.left = leftPos + '%';
        const rot = (Math.random() * 90 - 45) + 'deg';
        gift.style.setProperty('--rot', rot);
        this.giftQueue.appendChild(gift);
        setTimeout(() => gift.remove(), 1000);
    }

    async processMatches(matches, comboStep = 0) {
        // Подсчет подарков
        const giftsToDrop = this.calculateGiftDrops(matches, comboStep);

        // Анимация подарков
        for (let i = 0; i < giftsToDrop; i++) {
            setTimeout(() => this.animateGift(), i * 150);
        }
        this.sessionGifts += giftsToDrop;

        // Очки
        let points = matches.length * 10;
        let sizeBonus = 0;
        if (matches.length === 4) sizeBonus = 30;
        else if (matches.length === 5) sizeBonus = 80;
        else if (matches.length >= 6) sizeBonus = 150;

        points += sizeBonus;
        points = points * this.comboMultiplier;

        this.score += points;
        this.updateUI();

        // Проверка наград за очки
        this.checkScoreRewards(points);

        // Удаление
        matches.forEach(({r, c}) => {
            const el = this.getCellElement(r, c);
            el.classList.add('matched');
            this.grid[r][c] = null;
        });

        // Текст очков
        if (matches.length > 0) {
            const centerMatch = matches[Math.floor(matches.length / 2)];
            const cellEl = this.getCellElement(centerMatch.r, centerMatch.c);
            const rect = cellEl.getBoundingClientRect();
            const boardRect = this.boardElement.getBoundingClientRect();
            const x = rect.left - boardRect.left + rect.width / 2;
            const y = rect.top - boardRect.top;
            let text = `+${points}`;
            if (this.comboMultiplier > 1) text += ` (x${this.comboMultiplier}!)`;
            if (sizeBonus > 0) text = `⚡ ${text} ⚡`;
            this.showFloatingText(text, x, y, {delay: 2000});
        }

        await this.wait(300);
        this.applyGravity();
        this.refillBoard();
        this.renderBoard();
        await this.wait(200);

        const newMatches = this.findMatches();
        if (newMatches.length > 0) {
            this.comboMultiplier++;
            // Рекурсия с увеличением шага комбо
            await this.processMatches(newMatches, comboStep + 1);
        } else {
            this.isProcessing = false;
            this.comboMultiplier = 1;
            this.checkGameState();
        }
    }

    applyGravity() {
        for (let c = 0; c < this.width; c++) {
            let writeIdx = this.height - 1;
            for (let r = this.height - 1; r >= 0; r--) {
                if (this.grid[r][c] !== null) {
                    this.grid[writeIdx][c] = this.grid[r][c];
                    if (writeIdx !== r) this.grid[r][c] = null;
                    writeIdx--;
                }
            }
        }
    }

    refillBoard() {
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                if (this.grid[r][c] === null) {
                    this.grid[r][c] = this.getRandomType();
                    const el = this.getCellElement(r, c);
                    if (el) el.classList.add('falling');
                }
            }
        }
    }

    hasPossibleMoves() {
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                if (c < this.width - 1) {
                    this.swapInGrid(r, c, r, c + 1);
                    if (this.findMatches().length > 0) {
                        this.swapInGrid(r, c, r, c + 1);
                        return true;
                    }
                    this.swapInGrid(r, c, r, c + 1);
                }
                if (r < this.height - 1) {
                    this.swapInGrid(r, c, r + 1, c);
                    if (this.findMatches().length > 0) {
                        this.swapInGrid(r, c, r + 1, c);
                        return true;
                    }
                    this.swapInGrid(r, c, r + 1, c);
                }
            }
        }
        return false;
    }

    swapInGrid(r1, c1, r2, c2) {
        let temp = this.grid[r1][c1];
        this.grid[r1][c1] = this.grid[r2][c2];
        this.grid[r2][c2] = temp;
    }

    async checkDeadlock() {
        if (!this.hasPossibleMoves()) {
            this.showToast(this.i18n.noTurns);
            await this.wait(1000);
            this.showToast("");
            this.shuffleBoard();
            if (!this.hasPossibleMoves()) this.shuffleBoard();
        }
    }

    shuffleBoard() {
        let items = [];
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                items.push(this.grid[r][c]);
            }
        }
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [items[i], items[j]] = [items[j], items[i]];
        }
        let idx = 0;
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                this.grid[r][c] = items[idx++];
            }
        }
        this.renderBoard();
        setTimeout(async () => {
            const matches = this.findMatches();
            if (matches.length > 0) {
                this.isProcessing = true;
                await this.processMatches(matches);
            }
        }, 300);
    }

    // === Система подсказок ===
    initHintSystem() {
        // Добавляем обработчики событий для отслеживания активности пользователя
        this.boardElement.addEventListener('click', () => this.resetHintTimer());
        this.boardElement.addEventListener('mousedown', () => this.resetHintTimer());
        this.boardElement.addEventListener('mouseup', () => this.resetHintTimer());
        // this.boardElement.addEventListener('mouseenter', () => this.resetHintTimer());
    }

    resetHintSystem() {
        // Очищаем существующие подсказки
        this.clearHints();
        // Сбрасываем таймер
        this.resetHintTimer();
    }

    resetPowerUps() {
        // Сбрасываем количество усилений
        this.powerUps = {
            shuffle: 3,
            bomb: 2,
            rainbow: 1,
            moves: 1
        };
        this.activePowerUp = null;
        this.powerUpMode = false;
        this.updatePowerUpDisplay();
    }

    resetHintTimer() {
        // Сбрасываем таймер и запускаем заново
        if (this.hintTimer) {
            clearTimeout(this.hintTimer);
        }
        this.hintTimer = setTimeout(() => {
            this.showHint();
        }, this.hintTimeout);
    }

    findPossibleMoves() {
        const possibleMoves = [];

        // Проверяем каждую клетку и ее соседей
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                // Проверяем соседей (вправо, вниз)
                const neighbors = [
                    {r: r, c: c + 1}, // вправо
                    {r: r + 1, c: c}  // вниз
                ];

                for (const neighbor of neighbors) {
                    if (neighbor.r < this.height && neighbor.c < this.width) {
                        // Временно меняем местами
                        this.swapInGrid(r, c, neighbor.r, neighbor.c);
                        // const temp = this.grid[r][c];
                        // this.grid[r][c] = this.grid[neighbor.r][neighbor.c];
                        // this.grid[neighbor.r][neighbor.c] = temp;

                        // Проверяем, есть ли совпадения после обмена
                        const matches = this.findMatches();

                        // Возвращаем обратно
                        this.swapInGrid(neighbor.r, neighbor.c, r, c);
                        // this.grid[neighbor.r][neighbor.c] = this.grid[r][c];
                        // this.grid[r][c] = temp;

                        // Если есть совпадения, это возможный ход
                        if (matches.length > 0) {
                            possibleMoves.push({from: {r, c}, to: neighbor});
                        }
                    }
                }
            }
        }

        return possibleMoves;
    }

    showHint() {
        if (this.isProcessing || this.moves <= 0) return;

        const possibleMoves = this.findPossibleMoves();

        if (possibleMoves.length > 0) {
            // Выбираем случайный возможный ход
            const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

            // Подсвечиваем обе клетки
            this.highlightHintCells(randomMove.from, randomMove.to);

            // Автоматически убираем подсказку через 3 секунды
            // setTimeout(() => {
            //     this.clearHints();
            // }, 3000);
        }
    }

    highlightHintCells(cell1, cell2) {
        this.clearHints(); // Очищаем предыдущие подсказки

        const el1 = this.getCellElement(cell1.r, cell1.c);
        const el2 = this.getCellElement(cell2.r, cell2.c);

        if (el1 && el2) {
            el1.classList.add('hint-cell');
            el2.classList.add('hint-cell');
            this.hintCells = [el1, el2];
        }
    }

    clearHints() {
        this.hintCells.forEach(cell => {
            cell.classList.remove('hint-cell');
        });
        this.hintCells = [];
    }

    checkGameState() {
        if (this.moves <= 0) {
            this.stats.gamesPlayed++;
            const WIN_SCORE = 1000;
            let isWin = false;
            if (this.score >= WIN_SCORE) {
                this.stats.wins++;
                isWin = true;
            }
            if (this.score > this.stats.highScore) {
                this.stats.highScore = this.score;
            }

            // Сохранение подарков
            this.stats.totalGifts += this.sessionGifts;

            // Сохранение статистики усилений
            if (!this.stats.powerUpsUsed) {
                this.stats.powerUpsUsed = {
                    shuffle: 0,
                    bomb: 0,
                    rainbow: 0,
                    moves: 0
                };
            }

            this.saveStats();

            // Reset drag state
            this.resetDragState();

            this.modalTitle.textContent = isWin ? this.i18n.win : this.i18n.gameOver;
            this.modalTitle.style.color = isWin ? "#ffd700" : "#fff";

            this.finalScoreElement.textContent = this.score;
            this.modalHighScoreElement.textContent = this.stats.highScore;
            this.statWinsElement.textContent = this.stats.wins;
            this.statGamesElement.textContent = this.stats.gamesPlayed;

            this.statGiftsCollectedElement.textContent = this.sessionGifts;
            this.statTotalGiftsElement.textContent = this.stats.totalGifts;

            // Добавляем статистику усилений
            this.statPowerUpsUsedShuffle.textContent = this.stats.powerUpsUsed.shuffle || 0;
            this.statPowerUpsUsedBomb.textContent = this.stats.powerUpsUsed.bomb || 0;
            this.statPowerUpsUsedRainbow.textContent = this.stats.powerUpsUsed.rainbow || 0;
            this.statPowerUpsUsedMoves.textContent = this.stats.powerUpsUsed.moves || 0;

            this.modalElement.classList.add('active');
        }
    }

    updateUI() {
        this.scoreElement.textContent = this.score;
        this.movesElement.textContent = this.moves;
        this.giftBoxesElement.textContent = 'x' + this.sessionGifts;
    }

    showFloatingText(text, x, y, options = {}) {
        const floatEl = document.createElement('div');
        floatEl.classList.add('floating-text');

        // Применяем опции
        if (options.className) {
            floatEl.classList.add(options.className);
        }

        if (options.color) {
            floatEl.style.color = options.color;
        }

        if (options.fontSize) {
            floatEl.style.fontSize = options.fontSize;
        }

        floatEl.textContent = text;
        floatEl.style.left = `${x}px`;
        floatEl.style.top = `${y}px`;
        this.root.getElementsByClassName('board-container')[0].appendChild(floatEl);
        // this.boardElement.appendChild(floatEl);

        // Удаляем элемент после анимации
        setTimeout(() => floatEl.remove(), options.delay || 1000);
    }

    showToast(msg) {
        this.toastElement.textContent = msg;
        this.toastElement.classList.add('show');
        if (!msg) this.toastElement.classList.remove('show');
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    toggleGame() {
        if (this.expanded) {
            this.gameWidgetElement.classList.remove('expanded');
            this.gameWidgetElement.classList.add('collapsed');
        } else {
            this.gameWidgetElement.classList.add('expanded');
            this.gameWidgetElement.classList.remove('collapsed');
        }
    }

    // === Система усилений ===

    initPowerUpSystem() {
        this.powerUps = {
            shuffle: 3,    // Перемешивание
            bomb: 2,       // Бомба
            rainbow: 1,    // Очистка
            moves: 1       // Дополнительные ходы
        };
        this.activePowerUp = null;
        this.powerUpMode = false;

        // Получаем индикаторы количества
        this.powerUpElements = {};
        Object.keys(this.powerUps).forEach(type => {
            this.powerUpElements[type] = {
                item: this.root.querySelector(`[data-powerup="${type}"]`),
                count: this.root.querySelector(`#${type}-count`),
                icon: this.root.querySelector(`#${type}-icon`).textContent
            };
        });

        // Добавляем обработчики для кнопок усилений
        Object.keys(this.powerUps).forEach(type => {
            const element = this.powerUpElements[type].item;
            if (element) {
                element.addEventListener('click', () => this.activatePowerUp(type));
            }
        });

        // Добавляем обработчик для доски в режиме усиления
        this.boardElement.addEventListener('click', (e) => {
            if (this.powerUpMode && e.target.classList.contains('cell')) {
                this.handlePowerUpClick(e.target);
            }
        });

        this.updatePowerUpDisplay();

        // Получаем элементы для вывода  статистики
        this.statPowerUpsUsedShuffle = this.root.querySelector('#modal-shuffle-count');
        this.statPowerUpsUsedBomb = this.root.querySelector('#modal-bomb-count');
        this.statPowerUpsUsedRainbow = this.root.querySelector('#modal-rainbow-count');
        this.statPowerUpsUsedMoves = this.root.querySelector('#modal-moves-count');
    }

    activatePowerUp(type) {
        if (this.powerUps[type] <= 0 || this.isProcessing) return;

        this.activePowerUp = type;
        this.powerUpMode = true;

        // Добавляем класс режима усиления к игровому полю
        this.boardElement.classList.add('power-up-mode', `${type}-mode`);

        // Визуальная обратная связь
        Object.keys(this.powerUpElements).forEach(powerUpType => {
            const element = this.powerUpElements[powerUpType].item;
            if (powerUpType === type) {
                element.classList.add('active');
            } else {
                element.classList.remove('active');
            }
        });
    }

    getPowerUpIcon(type) {
        const powerUp = this.powerUpElements[type];
        if (powerUp) {
            return powerUp.icon || '?';
        }
        return '?';
    }

    handlePowerUpClick(cellElement) {
        if (!this.activePowerUp || this.isProcessing) return;

        const r = parseInt(cellElement.dataset.r);
        const c = parseInt(cellElement.dataset.c);

        this.usePowerUp(this.activePowerUp, r, c);
        this.deactivatePowerUp();
    }

    usePowerUp(type, r, c) {
        this.powerUps[type]--;
        this.updatePowerUpDisplay();

        // Отслеживаем использование усилений в статистике
        if (this.stats.powerUpsUsed) {
            this.stats.powerUpsUsed[type]++;
        }

        switch (type) {
            case 'shuffle':
                this.useShufflePowerUp();
                break;
            case 'bomb':
                this.useBombPowerUp(r, c);
                break;
            case 'rainbow':
                this.useClearPowerUp();
                break;
            case 'moves':
                this.useMovesPowerUp();
                break;
        }

        // Анимация эффекта
        this.showPowerUpEffect(type);
    }

    useShufflePowerUp() {
        // this.showToast('Поле перемешано!');
        this.shuffleBoard();
    }

    useBombPowerUp(centerR, centerC) {
        const affectedCells = [];

        // Очищаем 3x3 область вокруг выбранной клетки
        for (let r = Math.max(0, centerR - 1); r <= Math.min(this.height - 1, centerR + 1); r++) {
            for (let c = Math.max(0, centerC - 1); c <= Math.min(this.width - 1, centerC + 1); c++) {
                if (this.grid[r][c]) {
                    affectedCells.push({r, c});
                    this.grid[r][c] = null;
                }
            }
        }

        // Анимация взрыва
        this.animateBombExplosion(centerR, centerC);

        // Обработка совпадений и падения
        setTimeout(() => {
            this.applyGravity();
            this.refillBoard();
            this.renderBoard();

            // Проверяем новые совпадения
            setTimeout(() => {
                const newMatches = this.findMatches();
                if (newMatches.length > 0) {
                    this.isProcessing = true;
                    this.processMatches(newMatches);
                } else {
                    this.isProcessing = false;
                }
            }, 200);
        }, 300);

        // Очки за бомбу
        const bombPoints = affectedCells.length * 25;
        this.score += bombPoints;
        this.updateUI();

        // Показываем очки
        const centerCell = this.getCellElement(centerR, centerC);
        if (centerCell) {
            const rect = centerCell.getBoundingClientRect();
            const boardRect = this.boardElement.getBoundingClientRect();
            const x = rect.left - boardRect.left + rect.width / 2;
            const y = rect.top - boardRect.top;
            this.showFloatingText(`${this.powerUpElements['bomb'].icon} +${bombPoints}`, x, y, {
                className: 'floating-text-bomb',
                color: '#ff6b6b',
                fontSize: '1.2rem',
                delay: 2000
            });
        }
    }

    useClearPowerUp() {
        const typeCounts = {};

        // Считаем количество каждого типа
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                const type = this.grid[r][c];
                if (type) {
                    typeCounts[type] = (typeCounts[type] || 0) + 1;
                }
            }
        }

        // Находим самый редкий тип
        let rarestType = null;
        let minCount = Infinity;
        Object.entries(typeCounts).forEach(([type, count]) => {
            if (count < minCount) {
                minCount = count;
                rarestType = type;
            }
        });

        if (rarestType) {
            // Удаляем все клетки этого типа
            const rainbowCells = [];
            for (let r = 0; r < this.height; r++) {
                for (let c = 0; c < this.width; c++) {
                    if (this.grid[r][c] === rarestType) {
                        rainbowCells.push({r, c});
                        this.grid[r][c] = null;
                    }
                }
            }

            // Анимация радуги
            this.animateRainbowEffect(rarestType);

            // Обработка падения
            setTimeout(() => {
                this.applyGravity();
                this.refillBoard();
                this.renderBoard();

                // Проверяем новые совпадения
                setTimeout(() => {
                    const newMatches = this.findMatches();
                    if (newMatches.length > 0) {
                        this.isProcessing = true;
                        this.processMatches(newMatches);
                    } else {
                        this.isProcessing = false;
                    }
                }, 200);
            }, 300);

            // Очки за радугу
            const rainbowPoints = rainbowCells.length * 50;
            this.score += rainbowPoints;
            this.updateUI();

            // Показываем очки
            this.showFloatingText(`${this.powerUpElements['rainbow'].icon} +${rainbowPoints}`, 130, 130, {
                className: 'floating-text-rainbow',
                color: '#ff69b4',
                fontSize: '1.2rem',
                delay: 2000
            });
        }
    }

    useMovesPowerUp() {
        const bonusMoves = 5;
        this.moves += bonusMoves;
        this.updateUI();

        // Показываем бонусные ходы
        this.showFloatingText(`${this.powerUpElements['moves'].icon} +${bonusMoves} ходов!`, 130, 130, {
            className: 'floating-text-moves',
            color: '#ffd700',
            fontSize: '1.1rem',
            delay: 2000
        });
    }

    deactivatePowerUp() {
        this.activePowerUp = null;
        this.powerUpMode = false;

        // Убираем классы режима усиления с игрового поля
        this.boardElement.classList.remove('power-up-mode', 'bomb-mode', 'rainbow-mode', 'shuffle-mode', 'moves-mode');

        // Убираем активное состояние
        Object.keys(this.powerUpElements).forEach(type => {
            this.powerUpElements[type].item.classList.remove('active');
        });
    }

    updatePowerUpDisplay() {
        Object.keys(this.powerUps).forEach(type => {
            const countElement = this.powerUpElements[type].count;
            const itemElement = this.powerUpElements[type].item;

            if (countElement) {
                countElement.textContent = this.powerUps[type];
            }

            if (itemElement) {
                if (this.powerUps[type] <= 0) {
                    itemElement.classList.add('disabled');
                } else {
                    itemElement.classList.remove('disabled');
                }
            }
        });
    }

    showPowerUpEffect(type) {
        const effect = document.createElement('div');
        effect.classList.add('power-up-effect');

        const activeElement = this.powerUpElements[type].item;
        if (activeElement) {
            activeElement.appendChild(effect);
            setTimeout(() => effect.remove(), 500);
        }
    }

    animateBombExplosion(centerR, centerC) {
        // Создаем визуальный эффект взрыва
        for (let r = Math.max(0, centerR - 1); r <= Math.min(this.height - 1, centerR + 1); r++) {
            for (let c = Math.max(0, centerC - 1); c <= Math.min(this.width - 1, centerC + 1); c++) {
                const cell = this.getCellElement(r, c);
                if (cell) {
                    cell.style.animation = 'pop 0.5s ease-out';
                    setTimeout(() => {
                        cell.style.animation = '';
                    }, 500);
                }
            }
        }
    }

    animateRainbowEffect(targetType) {
        // Анимация удаления всех клеток targetType
        for (let r = 0; r < this.height; r++) {
            for (let c = 0; c < this.width; c++) {
                if (this.grid[r][c] === targetType) {
                    const cell = this.getCellElement(r, c);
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

    initCountdown() {
        const elements = {
            days: document.getElementById('cd-days'),
            hours: document.getElementById('cd-hours'),
            mins: document.getElementById('cd-mins'),
            secs: document.getElementById('cd-secs')
        };

        function update() {
            const now = new Date();
            const currentYear = now.getFullYear();
            const nextYear = new Date(currentYear + 1, 0, 1);
            const diff = nextYear - now;

            if (diff <= 0) {
                Object.values(elements).forEach(el => el.textContent = "00");
                return;
            }

            const d = Math.floor(diff / 1000 / 60 / 60 / 24);
            const h = Math.floor(diff / 1000 / 60 / 60) % 24;
            const m = Math.floor(diff / 1000 / 60) % 60;
            const s = Math.floor(diff / 1000) % 60;

            const fmt = (n) => n < 10 ? '0' + n : n;

            elements.days.textContent = fmt(d);
            elements.hours.textContent = fmt(h);
            elements.mins.textContent = fmt(m);
            elements.secs.textContent = fmt(s);
        }

        setInterval(update, 1000);
        update();
    }

    // === Система наград за достижения ===
    checkScoreRewards(points) {
        // Выдаем усиления за достижение определенных порогов очков
        const scoreThresholds = [
            {score: 500, powerUp: 'shuffle', count: 1},
            {score: 1000, powerUp: 'bomb', count: 1},
            {score: 1500, powerUp: 'moves', count: 1},
            {score: 2000, powerUp: 'rainbow', count: 1},
            {score: 3000, powerUp: 'shuffle', count: 2},
            {score: 5000, powerUp: 'bomb', count: 2}
        ];

        scoreThresholds.forEach(threshold => {
            if (this.score >= threshold.score && this.score - points < threshold.score) {
                // Достигнут новый порог - выдаем усиление
                this.powerUps[threshold.powerUp] += threshold.count;
                this.updatePowerUpDisplay();

                // Показываем уведомление о награде
                this.showFloatingText(`🎁 +${threshold.count} ${this.getPowerUpIcon(threshold.powerUp)}!`, 130, 130, {
                    className: 'floating-text-reward',
                    color: '#00ff00',
                    fontSize: '1.1rem'
                });

                // Анимация получения награды
                this.animatePowerUpReward(threshold.powerUp);
            }
        });
    }

    animatePowerUpReward(type) {
        // Анимация получения награды
        const element = this.powerUpElements[type].item;
        if (element) {
            element.style.animation = 'powerUpPulse 0.5s ease-out';
            setTimeout(() => {
                element.style.animation = '';
            }, 500);
        }
    }
}
