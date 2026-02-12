class Game {
    constructor() {
        this.player = null;
        this.map = null;
        this.inventory = [];
        this.gameStarted = false;
        this.gameEnded = false;
        this.startTime = null;
        this.helicopterTriggered = false;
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

        this.player = { name, class: playerClass };
        this.map = new GameMap();
        this.gameStarted = true;
        this.startTime = Date.now();

        document.getElementById('start-modal').classList.remove('active');
        this.addMessage(`¡Bienvenido, ${name}!`, 'epico');
        this.addMessage(`Clase: ${playerClass}`, 'especial');
        this.addMessage('Estás en tu habitación 803, Piso 8 del Hotel Raccoon City.', 'common');
        this.addMessage('Usa WASD o las flechas para moverte.', 'common');
        
        this.render();
    }

    move(direction) {
        if (!this.gameStarted || this.gameEnded) return;

        if (this.map.canMove(direction)) {
            this.map.move(direction);
            this.checkHelicopterEvent();
            this.render();
        } else {
            this.addMessage('No puedes moverte en esa dirección.', 'common');
        }
    }

    checkHelicopterEvent() {
        if (!this.helicopterTriggered && this.map.motherMatrix.x === 1 && this.map.motherMatrix.y === 1) {
            const cell = this.map.getCurrentCell();
            if (cell && cell.isDoor) {
                this.helicopterTriggered = true;
                this.map.triggerHelicopterCrash();
                this.addMessage('¡¡¡BOOM!!! Un ruido ensordecedor sacude el edificio.', 'epico');
                this.addMessage('Algo acaba de estrellarse contra el edificio...', 'especial');
            }
        }
    }

    interact() {
        if (!this.gameStarted || this.gameEnded) return;

        if (this.map.hasItem()) {
            this.showItemPickup();
        } else if (this.map.hasNote()) {
            this.showNote();
        } else if (this.map.hasInteraction()) {
            const interaction = this.map.getInteraction();
            this.addMessage(interaction.text, 'especial');
        } else if (this.map.isDoor()) {
            this.tryOpenDoor();
        } else if (this.map.isExitToFloor7()) {
            this.goToFloor7();
        } else {
            this.addMessage('No hay nada con lo que interactuar aquí.', 'common');
        }
    }

    showItemPickup() {
        const items = this.map.getItems();
        if (items.length === 0) return;

        const item = items[0];
        const confirm = window.confirm(`¿Recoger ${item.name}?\n${item.description}`);
        
        if (confirm) {
            this.inventory.push(item);
            this.map.removeItem(item.id);
            this.addMessage(`Has recogido: ${item.name}`, 'especial1');
            this.render();
        }
    }

    showNote() {
        const note = this.map.getNote();
        if (note) {
            alert(`${note.title}\n\n${note.text}`);
            this.addMessage(`Has leído: ${note.title}`, 'especial2');
        }
    }

    tryOpenDoor() {
        const keyNeeded = this.map.getDoorKey();
        const hasKey = this.inventory.some(item => item.id === keyNeeded);

        if (hasKey) {
            this.addMessage('Has usado la llave. La puerta se abre.', 'especial');
            const cell = this.map.getCurrentCell();
            cell.accessible = true;
            cell.isDoor = false;
        } else {
            this.addMessage(`Necesitas una llave para abrir esta puerta.`, 'common');
        }
    }

    goToFloor7() {
        const hasKey = this.inventory.some(item => item.id === 'llave_emergencia');
        if (hasKey) {
            this.addMessage('¡Has encontrado la salida de emergencia al Piso 7!', 'epico');
            this.addMessage('Continuará...', 'especial');
            setTimeout(() => this.endGame(), 2000);
        } else {
            this.addMessage('La puerta de emergencia está cerrada. Necesitas la llave.', 'common');
        }
    }

    showInventory() {
        const modal = document.getElementById('inventory-modal');
        const list = document.getElementById('inventory-list');
        
        if (this.inventory.length === 0) {
            list.innerHTML = '<p style="color: #888;">Tu inventario está vacío.</p>';
        } else {
            list.innerHTML = this.inventory.map(item => 
                `<div class="inventory-item especial1">
                    <strong>${item.name}</strong><br>
                    <small>${item.description}</small>
                </div>`
            ).join('');
        }
        
        modal.classList.add('active');
    }

    closeInventory() {
        document.getElementById('inventory-modal').classList.remove('active');
    }

    endGame() {
        if (this.gameEnded) return;
        
        this.gameEnded = true;
        const endTime = Date.now();
        const duration = Math.floor((endTime - this.startTime) / 1000);

        this.addMessage('========== MISIÓN FINALIZADA ==========', 'epico');
        this.addMessage(`Agente: ${this.player.name} (${this.player.class})`, 'especial');
        this.addMessage(`Tiempo: ${duration} segundos`, 'especial');
        this.addMessage(`Objetos recolectados: ${this.inventory.length}`, 'especial1');
    }

    render() {
        this.renderPlayerInfo();
        this.renderMap();
        this.renderStats();
    }

    renderPlayerInfo() {
        document.getElementById('player-info').innerHTML = 
            `👤 ${this.player.name} | 🎭 ${this.player.class} | 🎒 ${this.inventory.length} objetos`;
    }

    renderMap() {
        const grid = document.getElementById('map-grid');
        const room = this.map.currentRoom;
        
        if (!room || room.destroyed) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #ff0000;">ZONA DESTRUIDA</div>';
            document.getElementById('location-name').textContent = 'Zona Inaccesible';
            return;
        }

        document.getElementById('location-name').textContent = room.name;
        
        grid.style.gridTemplateColumns = `repeat(${room.size}, 1fr)`;
        
        let html = '';
        for (let y = 0; y < room.size; y++) {
            for (let x = 0; x < room.size; x++) {
                const key = `${x},${y}`;
                const cell = room.rooms[key];
                let cellClass = 'cell';
                let content = '';
                
                if (x === this.map.childMatrix.x && y === this.map.childMatrix.y) {
                    cellClass += ' player';
                    content = '🧍';
                } else if (cell) {
                    if (room.items[key] && room.items[key].length > 0) {
                        cellClass += ' item';
                        const item = room.items[key][0];
                        content = item.isMap ? '🗺️' : '📦';
                    } else if (room.notes[key]) {
                        cellClass += ' item';
                        content = '📄';
                    } else if (cell.isDoor) {
                        cellClass += ' exit';
                        content = '🚪';
                    } else if (cell.isWindow) {
                        content = '🪟';
                    } else if (room.exitToFloor7 && room.exitToFloor7.x === x && room.exitToFloor7.y === y) {
                        cellClass += ' exit';
                        content = '🪜';
                    } else {
                        content = '·';
                    }
                    
                    if (!cell.accessible) {
                        cellClass += ' blocked';
                        content = '🚫';
                    }
                }
                
                html += `<div class="${cellClass}" title="${cell ? cell.name : ''}">${content}</div>`;
            }
        }
        
        grid.innerHTML = html;
    }

    renderStats() {
        const cellName = this.map.getCurrentCellName();
        document.getElementById('stats').innerHTML = `
            <div>📍 Ubicación: ${cellName}</div>
            <div>🎒 Inventario: ${this.inventory.length} objetos</div>
            <div>🗺️ Sala: [${this.map.motherMatrix.x},${this.map.motherMatrix.y}]</div>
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
