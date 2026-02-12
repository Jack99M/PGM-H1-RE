class Player {
    constructor(name, playerClass) {
        this.name = name;
        this.class = playerClass;
        this.x = 0;
        this.y = 0;
        this.collectCount = 0;
        this.turnCount = 0;
        this.hasMap = false;
        this.exploredFloors = [];
    }

    move(dx, dy, maxX, maxY) {
        const newX = this.x + dx;
        const newY = this.y + dy;
        
        if (newX >= 0 && newX < maxX && newY >= 0 && newY < maxY) {
            this.x = newX;
            this.y = newY;
            this.turnCount++;
            return true;
        }
        return false;
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    incrementCollect() {
        this.collectCount++;
    }

    getStats() {
        return {
            name: this.name,
            class: this.class,
            collectCount: this.collectCount,
            turnCount: this.turnCount,
            hasMap: this.hasMap
        };
    }

    collectMap() {
        this.hasMap = true;
    }

    exploreFloor(floor) {
        if (!this.exploredFloors.includes(floor)) {
            this.exploredFloors.push(floor);
        }
    }

    hasExploredFloor(floor) {
        return this.exploredFloors.includes(floor);
    }
}
