class Game {
    constructor() {
        this.player = null;
        this.map = null;
        this.inventory = null;
        this.gameStarted = false;
        this.gameEnded = false;
        this.startTime = null;
        this.setupKeyboardControls();
    }

    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameStarted || this.gameEnded) return;
            
            switch(e.key.toLowerCase()) {
                case 'w':
                case 'arrowup':
                    this.move('up');
                    break;
                case 's':
                case 'arrowdown':
                    this.move('down');
                    break;
                case 'a':
                case 'arrowleft':
                    this.move('left');
                    break;
                case 'd':
                case 'arrowright':
                    this.move('right');
                    break;
            }
        });
    }

    startGame() {
        const name = document.getElementById('player-name').value.trim();
        const playerClass = document.getElementById('player-class').value;

        if (!name) {
            alert('Por favor, ingresa tu nombre de agente para continuar');
            return;
        }

        this.player = new Player(name, playerClass);
        this.map = new GameMap();
        this.inventory = new Inventory();
        this.gameStarted = true;
        this.startTime = Date.now();

        document.getElementById('start-modal').classList.remove('active');
        this.addMessage(`¡Bienvenido, ${name}!`, 'legendary');
        this.addMessage(`Has sido asignado como: ${playerClass}`, 'rare');
        this.addMessage('Te encuentras en la azotea del hotel. Muévete con WASD o las flechas del teclado.', 'common');
        this.addMessage('Busca objetos en el mapa y recoléctalos para completar tu misión.', 'common');
        
        this.render();
    }

    move(direction) {
        if (!this.gameStarted || this.gameEnded) return;

        let dx = 0, dy = 0;
        
        switch(direction) {
            case 'up': dy = -1; break;
            case 'down': dy = 1; break;
            case 'left': dx = -1; break;
            case 'right': dx = 1; break;
        }

        const moved = this.player.move(dx, dy, this.map.childMatrix.size, this.map.childMatrix.size);
        
        if (moved) {
            const pos = this.player.getPosition();
            this.map.getCell(pos.x, pos.y).explored = true;
            this.render();
        } else {
            this.addMessage('No puedes moverte en esa dirección. Hay una pared bloqueando el camino.', 'common');
        }
    }

    collect() {
        if (!this.gameStarted || this.gameEnded) return;

        if (!this.inventory.canCollectMore()) {
            this.addMessage('¡Has alcanzado el límite máximo de recolecciones! La misión ha terminado.', 'rare');
            this.endGame();
            return;
        }

        const pos = this.player.getPosition();
        
        if (this.map.hasItem(pos.x, pos.y)) {
            const mapItem = this.map.getItem(pos.x, pos.y);
            this.map.collectItem(pos.x, pos.y);
            
            if (mapItem.isMap) {
                this.player.collectMap();
                this.addMessage('¡Has encontrado el MINIMAPA! Ahora puedes ver el mapa de cada piso que explores.', 'especial');
            } else {
                const item = this.inventory.addItem(mapItem.rarity);
                this.player.incrementCollect();
                
                this.addMessage(`¡Objeto encontrado! Has recolectado: ${item.type} (Valor: ${item.value})`, item.rarity);
                
                if (item.rarity === 'epico') {
                    this.addMessage('¡FELICIDADES! Has encontrado un objeto épico. ¡Misión completada!', 'epico');
                    setTimeout(() => this.endGame(), 2000);
                }
            }
        } else {
            this.addMessage('No hay ningún objeto en esta ubicación. Sigue explorando el mapa.', 'common');
        }

        this.render();
    }

    showInventory() {
        const modal = document.getElementById('inventory-modal');
        const list = document.getElementById('inventory-list');
        
        const items = this.inventory.getItems();
        
        if (items.length === 0) {
            list.innerHTML = '<p style="color: #888;">Tu inventario está vacío. Explora el mapa para encontrar objetos.</p>';
        } else {
            list.innerHTML = items.map(item => 
                `<div class="inventory-item ${item.rarity}">
                    <strong>Objeto #${item.id}</strong> - ${item.type} 
                    <span style="float: right;">Valor: ${item.value}</span>
                </div>`
            ).join('');
        }
        
        modal.classList.add('active');
    }

    closeInventory() {
        document.getElementById('inventory-modal').classList.remove('active');
    }

    goDownstairs() {
        if (!this.gameStarted || this.gameEnded) return;

        const pos = this.player.getPosition();
        
        if (this.map.hasExit(pos.x, pos.y)) {
            const nextFloor = this.map.getNextFloor();
            if (nextFloor) {
                this.map.changeLocation(nextFloor);
                this.player.x = 2;
                this.player.y = 0;
                this.addMessage(`Has bajado al ${this.map.getCurrentLocationName()}`, 'especial');
                this.render();
            } else {
                this.addMessage('No puedes bajar más. Has llegado al último piso.', 'common');
            }
        } else {
            this.addMessage('No hay escaleras aquí. Busca la casilla con escaleras para bajar de piso.', 'common');
        }
    }

    endGame() {
        if (this.gameEnded) return;
        
        this.gameEnded = true;
        const endTime = Date.now();
        const duration = Math.floor((endTime - this.startTime) / 1000);
        const stats = this.player.getStats();
        const summary = this.inventory.getSummary();

        this.addMessage('========== MISIÓN FINALIZADA ==========', 'legendary');
        this.addMessage(`Agente: ${stats.name} (${stats.class})`, 'rare');
        this.addMessage(`Número de turnos realizados: ${stats.turnCount}`, 'rare');
        this.addMessage(`Tiempo total de misión: ${duration} segundos`, 'rare');
        this.addMessage(`Total de objetos recolectados: ${summary.total}`, 'common');
        this.addMessage(`Desglose: ${summary.common} comunes, ${summary.especial1} esp1, ${summary.especial2} esp2, ${summary.especial3} esp3, ${summary.especial} especial, ${summary.epico} épicos`, 'common');
        
        if (summary.epico > 0) {
            this.addMessage('¡ÉXITO TOTAL! Has completado la misión encontrando un objeto épico.', 'epico');
        } else {
            this.addMessage('Misión terminada. No se encontraron objetos épicos.', 'rare');
        }
    }

    render() {
        this.renderPlayerInfo();
        this.renderMap();
        this.renderStats();
    }

    renderPlayerInfo() {
        const stats = this.player.getStats();
        document.getElementById('player-info').innerHTML = 
            `👤 ${stats.name} | 🎭 ${stats.class} | 🎒 ${this.inventory.getCount()} objetos`;
    }

    renderMap() {
        const grid = document.getElementById('map-grid');
        const pos = this.player.getPosition();
        const matrix = this.map.childMatrix;
        const currentFloor = this.map.motherMatrix[this.map.currentLocation].floor;
        
        if (this.player.hasMap) {
            this.player.exploreFloor(currentFloor);
        }
        
        const canSeeMap = this.player.hasMap && this.player.hasExploredFloor(currentFloor);
        
        document.getElementById('location-name').textContent = this.map.getCurrentLocationName();
        
        let html = '';
        for (let y = 0; y < matrix.size; y++) {
            for (let x = 0; x < matrix.size; x++) {
                let cellClass = 'cell';
                let content = '';
                
                if (x === pos.x && y === pos.y) {
                    cellClass += ' player';
                    content = '🧍';
                } else if (canSeeMap) {
                    if (this.map.hasExit(x, y)) {
                        cellClass += ' exit';
                        content = '🪜';
                    } else if (this.map.hasItem(x, y)) {
                        const item = this.map.getItem(x, y);
                        if (item && item.isMap) {
                            cellClass += ' item';
                            content = '🗺️';
                        } else {
                            cellClass += ' item';
                            content = '📦';
                        }
                    } else if (matrix.cells[y][x].explored) {
                        content = '·';
                    }
                } else {
                    if (this.map.hasExit(x, y)) {
                        cellClass += ' exit';
                        content = '🪜';
                    } else if (this.map.hasItem(x, y)) {
                        const item = this.map.getItem(x, y);
                        if (item && item.isMap) {
                            cellClass += ' item';
                            content = '🗺️';
                        }
                    }
                }
                
                html += `<div class="${cellClass}">${content}</div>`;
            }
        }
        
        grid.innerHTML = html;
    }

    renderStats() {
        const stats = this.player.getStats();
        const summary = this.inventory.getSummary();
        
        document.getElementById('stats').innerHTML = `
            <div>⚡ Turnos jugados: ${stats.turnCount}</div>
            <div>📦 Objetos recolectados: ${stats.collectCount}/${this.inventory.maxCollections}</div>
            <div>🗺️ Minimapa: ${stats.hasMap ? 'Sí' : 'No'}</div>
        `;
    }

    addMessage(text, type = 'common') {
        const messages = document.getElementById('messages');
        const msg = document.createElement('div');
        msg.className = `message ${type}`;
        msg.textContent = `> ${text}`;
        messages.appendChild(msg);
        messages.scrollTop = messages.scrollHeight;
    }

    reset() {
        if (confirm('¿Estás seguro de que quieres reiniciar la partida? Se perderá todo tu progreso actual.')) {
            location.reload();
        }
    }
}

const game = new Game();
