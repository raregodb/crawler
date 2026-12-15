let movementManager = {
    update: function (obj) {
        if (obj.move_x === 0 && obj.move_y === 0)
            return "stop";

        let newX = obj.pos_x + Math.floor(obj.move_x * obj.speed);
        let newY = obj.pos_y + Math.floor(obj.move_y * obj.speed);

        //console.log(newX, newY)
        if (!this.isWalkable(obj, newX, newY)) return "break";

        obj.pos_x = newX;
        obj.pos_y = newY;
        //console.log("pos was upd", obj.pos_x, obj.pos_y)
    },

    getRandomNumber: function () {
        const numbers = [-1, 0, 1];
        const randomIndex = Math.floor(Math.random() * numbers.length);
        return numbers[randomIndex];
    },

tryToMove: function (obj, x, y) {
        let newX = x;
        let newY = y;

        if (!this.isWalkable(obj, newX, newY)) {
            return "break";
        }

        obj.pos_x = newX;
        obj.pos_y = newY;
    },

    pathfindingAStar: function(obj, startX, startY, endX, endY) {
        const openSet = [];
        const closedSet = new Set();
        const cameFrom = new Map();

        const startNode = { x: startX, y: startY, g: 0, h: this.heuristic(startX, startY, endX, endY), f: 0 };
        openSet.push(startNode);

        while (openSet.length > 0) {
            // Сортируем openSet по f и выбираем узел с наименьшим f
            openSet.sort((a, b) => a.f - b.f);
            const currentNode = openSet.shift();

            // Если достигли конечной точки, восстанавливаем путь
            if (currentNode.x === endX && currentNode.y === endY) {
                return this.reconstructPath(cameFrom, currentNode);
            }

            closedSet.add(`${currentNode.x},${currentNode.y}`);

            // Получаем соседние узлы
            const neighbors = this.getNeighbors(obj, currentNode.x, currentNode.y);
            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.x},${neighbor.y}`;
                if (closedSet.has(neighborKey)) continue; // Игнорируем уже проверенные узлы

                const tentativeG = currentNode.g + 1;

                // Если сосед не в openSet, добавляем его
                if (!openSet.some(node => node.x === neighbor.x && node.y === neighbor.y)) {
                    openSet.push({ ...neighbor, g: tentativeG, h: this.heuristic(neighbor.x, neighbor.y, endX, endY) });
                } else if (tentativeG < neighbor.g) {
                    // Если найден более короткий путь к соседу, обновляем его
                    neighbor.g = tentativeG;
                }

                // Сохраняем путь
                cameFrom.set(neighborKey, currentNode);
            }
        }

        //console.warn("путь не был найден");
        return []; // Если путь не найден
    },

    heuristic: function(x1, y1, x2, y2) {
        return Math.abs(x1 - x2) + Math.abs(y1 - y2);
    },

    getNeighbors: function(obj, x, y) {
        const neighbors = [];
        const directions = [
            { x: 0, y: 1 },
            { x: 1, y: 0 },
            { x: 1, y: 1 },
            { x: 0, y: -1 },
            { x: -1, y: 0 },
            { x: -1, y: 1 },
            { x: 1, y: -1 },
            { x: -1, y: -1 }
        ];

        for (const dir of directions) {
            const newX = x + dir.x * obj.speed;
            const newY = y + dir.y * obj.speed;

            // Проверяем, можно ли перемещаться в эту клетку
            if (this.isWalkable(obj, newX, newY) === true) {
                neighbors.push({ x: newX, y: newY });
            }
        }

        return neighbors;
    },

    isWalkable: function(obj, x, y) {
        const ts = mapManager.getTilesByCords(x + obj.size_x / 2, y + obj.size_x / 2);

        if (ts[0] !== 91 && ts[2] === 0)
            return true
        else {
            //console.warn("this is not walkable", x + obj.size_x / 2, y + obj.size_x / 2, ts[0], ts[2])
            return false
        }
    },

    reconstructPath: function(cameFrom, currentNode) {
        let totalPath = [{ x: currentNode.x, y: currentNode.y }];
        let currentKey = `${currentNode.x},${currentNode.y}`;

        while (cameFrom.has(currentKey)) {
            currentNode = cameFrom.get(currentKey);
            totalPath.push({ x: currentNode.x, y: currentNode.y });
            currentKey = `${currentNode.x},${currentNode.y}`;
        }

        return totalPath;
    }
}