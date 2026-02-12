class GameMap {
    constructor() {
        this.motherMatrix = this.createMotherMatrix();
        this.currentLocation = 'azotea';
        this.childMatrix = null;
        this.loadChildMatrix(this.currentLocation);
    }

    createMotherMatrix() {
        return {
            azotea: { name: 'Azotea', floor: 9, exits: ['piso8'], exitPos: {x: 2, y: 4} },
            piso8: { name: 'Piso 8', floor: 8, exits: ['azotea', 'piso7'], exitPos: {x: 2, y: 4} },
            piso7: { name: 'Piso 7', floor: 7, exits: ['piso8', 'piso6'], exitPos: {x: 2, y: 4} },
            piso6: { name: 'Piso 6', floor: 6, exits: ['piso7', 'piso5'], exitPos: {x: 2, y: 4} },
            piso5: { name: 'Piso 5', floor: 5, exits: ['piso6', 'piso4'], exitPos: {x: 2, y: 4} },
            piso4: { name: 'Piso 4', floor: 4, exits: ['piso5', 'piso3'], exitPos: {x: 2, y: 4} },
            piso3: { name: 'Piso 3', floor: 3, exits: ['piso4', 'piso2'], exitPos: {x: 2, y: 4} },
            piso2: { name: 'Piso 2', floor: 2, exits: ['piso3', 'piso1'], exitPos: {x: 2, y: 4} },
            piso1: { name: 'Piso 1 - Lobby', floor: 1, exits: ['piso2'], exitPos: {x: 2, y: 4} }
        };
    }

    loadChildMatrix(location) {
        const size = 5;
        const exitPos = this.motherMatrix[location].exitPos;
        this.childMatrix = {
            location: location,
            size: size,
            cells: this.generateCells(size),
            items: this.generateItems(size, location),
            exitPos: exitPos
        };
    }

    generateCells(size) {
        const cells = [];
        for (let y = 0; y < size; y++) {
            const row = [];
            for (let x = 0; x < size; x++) {
                row.push({ type: 'empty', explored: false });
            }
            cells.push(row);
        }
        return cells;
    }

    generateItems(size, location) {
        const items = [];
        const floor = this.motherMatrix[location].floor;
        
        if (location === 'azotea') {
            const mapX = Math.floor(Math.random() * size);
            const mapY = Math.floor(Math.random() * size);
            items.push({ x: mapX, y: mapY, collected: false, rarity: 'map', isMap: true });
        }
        
        const itemCount = Math.floor(Math.random() * 3) + 2;
        
        for (let i = 0; i < itemCount; i++) {
            const x = Math.floor(Math.random() * size);
            const y = Math.floor(Math.random() * size);
            
            if (!items.some(item => item.x === x && item.y === y)) {
                const rarity = this.determineRarity(floor);
                items.push({ x, y, collected: false, rarity });
            }
        }
        return items;
    }

    determineRarity(floor) {
        if (floor >= 7) {
            const rand = Math.random() * 100;
            if (rand < 70) return 'common';
            if (rand < 95) return 'especial1';
            return 'especial2';
        } else if (floor >= 4) {
            const rand = Math.random() * 100;
            if (rand < 50) return 'especial1';
            if (rand < 80) return 'especial2';
            return 'especial3';
        } else {
            const rand = Math.random() * 100;
            if (rand < 40) return 'especial3';
            if (rand < 70) return 'especial';
            return 'epico';
        }
    }

    getCell(x, y) {
        if (this.childMatrix && y >= 0 && y < this.childMatrix.size && x >= 0 && x < this.childMatrix.size) {
            return this.childMatrix.cells[y][x];
        }
        return null;
    }

    hasItem(x, y) {
        return this.childMatrix.items.some(item => item.x === x && item.y === y && !item.collected);
    }

    getItem(x, y) {
        return this.childMatrix.items.find(item => item.x === x && item.y === y && !item.collected);
    }

    collectItem(x, y) {
        const item = this.childMatrix.items.find(item => item.x === x && item.y === y && !item.collected);
        if (item) {
            item.collected = true;
            return true;
        }
        return false;
    }

    canChangeLocation(newLocation) {
        const current = this.motherMatrix[this.currentLocation];
        return current && current.exits.includes(newLocation);
    }

    changeLocation(newLocation) {
        if (this.canChangeLocation(newLocation)) {
            this.currentLocation = newLocation;
            this.loadChildMatrix(newLocation);
            return true;
        }
        return false;
    }

    getCurrentLocationName() {
        return this.motherMatrix[this.currentLocation].name;
    }

    getAvailableExits() {
        return this.motherMatrix[this.currentLocation].exits;
    }

    hasExit(x, y) {
        const exitPos = this.childMatrix.exitPos;
        return exitPos && x === exitPos.x && y === exitPos.y;
    }

    getNextFloor() {
        const exits = this.getAvailableExits();
        return exits.find(exit => this.motherMatrix[exit].floor < this.motherMatrix[this.currentLocation].floor);
    }
}
