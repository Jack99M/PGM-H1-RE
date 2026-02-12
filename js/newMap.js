class GameMap {
    constructor() {
        this.currentFloor = 8;
        this.motherMatrix = { x: 0, y: 0 }; // Posición en matriz madre 3x3
        this.childMatrix = { x: 0, y: 0 }; // Posición en matriz hija
        this.floorData = FLOOR8_DATA;
        this.currentRoom = null;
        this.helicopterCrashed = false;
        this.loadRoom(0, 0);
    }

    loadRoom(motherX, motherY) {
        const key = `${motherX},${motherY}`;
        this.currentRoom = this.floorData[key];
        this.motherMatrix = { x: motherX, y: motherY };
        
        if (this.currentRoom && this.currentRoom.startPos) {
            this.childMatrix = { ...this.currentRoom.startPos };
        } else {
            this.childMatrix = { x: 0, y: 0 };
        }
    }

    triggerHelicopterCrash() {
        if (!this.helicopterCrashed) {
            this.helicopterCrashed = true;
            this.floorData['0,2'].destroyed = true;
            this.floorData['1,2'].destroyed = true;
            this.floorData['2,2'].destroyed = true;
            this.floorData['2,1'].destroyed = true;
        }
    }

    canMove(direction) {
        if (!this.currentRoom || this.currentRoom.destroyed) return false;

        let newX = this.childMatrix.x;
        let newY = this.childMatrix.y;

        switch(direction) {
            case 'up': newY--; break;
            case 'down': newY++; break;
            case 'left': newX--; break;
            case 'right': newX++; break;
        }

        const size = this.currentRoom.size;
        if (newX < 0 || newX >= size || newY < 0 || newY >= size) {
            return this.canChangeRoom(direction);
        }

        const cellKey = `${newX},${newY}`;
        const cell = this.currentRoom.rooms[cellKey];
        return cell && cell.accessible;
    }

    move(direction) {
        let newX = this.childMatrix.x;
        let newY = this.childMatrix.y;

        switch(direction) {
            case 'up': newY--; break;
            case 'down': newY++; break;
            case 'left': newX--; break;
            case 'right': newX++; break;
        }

        const size = this.currentRoom.size;
        
        if (newX < 0 || newX >= size || newY < 0 || newY >= size) {
            return this.changeRoom(direction);
        }

        const cellKey = `${newX},${newY}`;
        const cell = this.currentRoom.rooms[cellKey];
        
        if (cell && cell.accessible && !cell.isDoor) {
            this.childMatrix = { x: newX, y: newY };
            return true;
        }

        return false;
    }

    canChangeRoom(direction) {
        let newMotherX = this.motherMatrix.x;
        let newMotherY = this.motherMatrix.y;

        switch(direction) {
            case 'up': newMotherY--; break;
            case 'down': newMotherY++; break;
            case 'left': newMotherX--; break;
            case 'right': newMotherX++; break;
        }

        if (newMotherX < 0 || newMotherX >= 3 || newMotherY < 0 || newMotherY >= 3) {
            return false;
        }

        const key = `${newMotherX},${newMotherY}`;
        const room = this.floorData[key];
        return room && !room.destroyed && room.accessible !== false;
    }

    changeRoom(direction) {
        let newMotherX = this.motherMatrix.x;
        let newMotherY = this.motherMatrix.y;

        switch(direction) {
            case 'up': newMotherY--; break;
            case 'down': newMotherY++; break;
            case 'left': newMotherX--; break;
            case 'right': newMotherX++; break;
        }

        if (this.canChangeRoom(direction)) {
            this.loadRoom(newMotherX, newMotherY);
            
            switch(direction) {
                case 'up': this.childMatrix.y = this.currentRoom.size - 1; break;
                case 'down': this.childMatrix.y = 0; break;
                case 'left': this.childMatrix.x = this.currentRoom.size - 1; break;
                case 'right': this.childMatrix.x = 0; break;
            }
            
            return true;
        }

        return false;
    }

    getCurrentCell() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.rooms[key];
    }

    getCurrentCellName() {
        const cell = this.getCurrentCell();
        return cell ? cell.name : 'Desconocido';
    }

    hasItem() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.items[key] && this.currentRoom.items[key].length > 0;
    }

    getItems() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.items[key] || [];
    }

    removeItem(itemId) {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        if (this.currentRoom.items[key]) {
            this.currentRoom.items[key] = this.currentRoom.items[key].filter(item => item.id !== itemId);
        }
    }

    hasNote() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.notes[key] !== undefined;
    }

    getNote() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.notes[key];
    }

    hasInteraction() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.interactions && this.currentRoom.interactions[key] !== undefined;
    }

    getInteraction() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.interactions ? this.currentRoom.interactions[key] : null;
    }

    isDoor() {
        const cell = this.getCurrentCell();
        return cell && cell.isDoor;
    }

    getDoorKey() {
        const cell = this.getCurrentCell();
        return cell && cell.needsKey ? cell.needsKey : null;
    }

    isExitToFloor7() {
        const key = `${this.childMatrix.x},${this.childMatrix.y}`;
        return this.currentRoom.exitToFloor7 && 
               this.currentRoom.exitToFloor7.x === this.childMatrix.x && 
               this.currentRoom.exitToFloor7.y === this.childMatrix.y;
    }

    getRoomName() {
        return this.currentRoom ? this.currentRoom.name : 'Desconocido';
    }
}
