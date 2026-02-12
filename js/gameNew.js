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

        this.player = { name, class: playerClass, turnCount: 0 };
        this.map = new GameMap();
        this.gameStarted = true;
        this.startTime = Date.now();

        document.getElementById('start-modal').classList.remove('active');
        this.addMessage(`¡Bienvenido, ${name}!`, 'epico');
        this.addMessage(`Clase: ${playerClass}`, 'especial');
        this.addMessage('Estás en tu habitación 803. Busca la llave para salir.', 'common');
        
        this.render();
    }

    move(direction) {
        if (!this.gameStarted || this.gameEnded) return;

        if (this.map.canMove(direction)) {
            this.map.move(direction);
            this.player.turnCount++;
            
            if (!this.helicopterTriggered && this.map.motherMatrix.x === 1 && this.map.motherMatrix.y === 1) {
                this.triggerHelicopter();
            }
            
            this.render();
        } else {
            this.addMessage('No puedes moverte en esa dirección.', 'common');
        }
    }

    triggerHelicopter() {
        this.helicopterTriggered = true;
        this.map.triggerHelicopterCrash();
        this.addMessage('¡¡¡BOOM!!! Un helicóptero se ha estrellado contra el edificio!', 'epico');
        this.addMessage('Las escaleras principales y el ascensor han sido destruidos.', 'especial');
    }

    interact() {
        if (!this.gameStarted || this.gameEnded) return;

        if (this.map.hasInteraction()) {
            const interaction = this.map.getInteraction();
            this.addMessage(interaction.text, 'especial');
            return;
        }

        if (this.map.hasNote()) {
            const note = this.map.getNote();
            this.showNote(note);
            return;
        }

        if (this.map.isDoor()) {
            const keyNeeded = this.map.getDoorKey();
            const cell = this.map.getCurrentCell();
            
            if (this.hasItem(keyNeeded)) {
                this.addMessage('Has usado la llave. La puerta se abre.', 'especial1');
                cell.accessible = true;
                cell.isDoor = false;
                this.render();
            } else {
                this.addMessage(`Puerta cerrada. Necesitas: ${keyNeeded}`, 'common');
            }
            return;
        }

        if (this.map.isExitToFloor7()) {
            if (this.hasItem('llave_emergencia')) {
                this.addMessage('¡Has encontrado las escaleras de emergencia al Piso 7!', 'epico');
                this.addMessage('¡Misión completada!', 'epico');
                setTimeout(() => this.endGame(), 2000);
            } else {
                this.addMessage('La puerta está cerrada. Necesitas la llave de emergencia.', 'common');
            }
            return;
        }

        this.addMessage('No hay nada especial aquí.', 'common');
    }

    collect() {
        if (!this.gameStarted || this.gameEnded) return;

        if (this.map.hasItem()) {
            const items = this.map.getItems();
            items.forEach(item => {
                this.inventory.push(item);
                this.addMessage(`¡Recogiste: ${item.name}!`, 'especial1');
                this.map.removeItem(item.id);
            });
            this.render();
        } else {
            this.addMessage('No hay objetos aquí.', 'common');
        }
    }

    hasItem(itemId) {
        return this.inventory.some(item => item.id === itemId);
    }

    showNote(note) {
        const modal = document.getElementById('inventory-modal');
        const list = document.getElementById('inventory-list');
        
        list.innerHTML = `
            <h3 style="color: #ff6b6b;">${note.title}</h3>
            <p style="color: #e0e0e0; line-height: 1.6; margin-top: 15px;">${note.text}</p>
        `;
        
        modal.classList.add('active');
    }

    showInventory() {
        const modal = document.getElementById('inventory-modal');
        const list = document.getElementById('inventory-list');
        
        if (this.inventory.length === 0) {
            list.innerHTML = '<p style="color: #888;">Tu inventario está vacío.</p>';
        } else {
            list.innerHTML = '<h3 style="color: #ff6b6b; margin-bottom: 15px;">Inventario</h3>' +
                this.inventory.map(item => 
                    `<div class="inventory-item especial1">
                        <strong>${item.name}</strong>
                        <p style="font-size: 12px; color: #aaa; margin-top: 5px;">${item.description}</p>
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
        this.addMessage(`Turnos: ${this.player.turnCount} | Tiempo: ${duration}s`, 'especial1');
        this.addMessage(`Objetos recolectados: ${this.inventory.length}`, 'common');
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
        const size = this.map.currentRoom.size;
        
        document.getElementById('location-name').textContent = 
            `${this.map.getRoomName()} - ${this.map.getCurrentCellName()}`;
        
        let html = '';
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const key = `${x},${y}`;
                const cell = this.map.currentRoom.rooms[key];
                let cellClass = 'cell';
                let content = '';
                
                if (x === this.map.childMatrix.x && y === this.map.childMatrix.y) {
                    cellClass += ' player';
                    content = '🧍';
                } else if (cell && cell.accessible) {
                    const items = this.map.currentRoom.items[key];
                    const note = this.map.currentRoom.notes[key];
                    const interaction = this.map.currentRoom.interactions && this.map.currentRoom.interactions[key];
                    
                    if (items && items.length > 0) {
                        cellClass += ' item';
                        content = '📦';
                    } else if (note) {
                        cellClass += ' item';
                        content = '📄';
                    } else if (interaction) {
                        cellClass += ' item';
                        content = '🪟';
                    } else if (cell.isDoor) {
                        cellClass += ' exit';
                        content = '🚪';
                    } else if (this.map.currentRoom.exitToFloor7 && 
                               this.map.currentRoom.exitToFloor7.x === x && 
                               this.map.currentRoom.exitToFloor7.y === y) {
                        cellClass += ' exit';
                        content = '🪜';
                    } else {
                        content = '·';
                    }
                } else {
                    cellClass += ' destroyed';
                    content = '❌';
                }
                
                html += `<div class="${cellClass}">${content}</div>`;
            }
        }
        
        grid.innerHTML = html;
        grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    }

    renderStats() {
        document.getElementById('stats').innerHTML = `
            <div>⚡ Turnos: ${this.player.turnCount}</div>
            <div>📦 Objetos: ${this.inventory.length}</div>
            <div>📍 Posición: [${this.map.motherMatrix.x},${this.map.motherMatrix.y}] - [${this.map.childMatrix.x},${this.map.childMatrix.y}]</div>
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
