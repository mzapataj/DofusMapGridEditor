const cellTypeEnum = Object.freeze({
    OBSTACLE: -1,
    VOID: 0,
    NORMAL: 1,
    INITIAL: 2,
    PATH: 3,
    GOAL: 4,
});

const gridPrototype = {
    cells: [],
    canvas: null,
    ctx: null,
    tileHeight: 0,
    tileSize: 0,
    gridSize: 0,
    lineWidth: 1,
    offsetX: 0,
    offsetY: 0,
    primaryCellColor: '#958e67',
    secondaryCellColor: '#8d865d',
    lineColor: '#000000',
    canvasBackgroundColor: '#1a1a1a',
    cellType: cellTypeEnum,
    cellTypeColor: null,
    init: function (config = {}) {
        this.cellTypeColor = {
            [cellTypeEnum.OBSTACLE]: '#000000',
            [cellTypeEnum.VOID]: this.canvasBackgroundColor,
            [cellTypeEnum.NORMAL]: [this.primaryCellColor, this.secondaryCellColor],
            [cellTypeEnum.PATH]: '#3240a8'
        };
        Object.assign(this, config);

        this.cells = Array(this.gridSize).fill(this.cellType.NORMAL).map(() => Array(this.gridSize).fill(this.cellType.NORMAL));
        this.canvas = document.querySelector(this.gridCanvasSelector);
        this.ctx = this.canvas.getContext('2d');
        this.tileHeight = this.tileSize / 2;
        this.canvasWidth = (this.gridSize + 1) * this.tileSize * 2;
        this.canvasHeight = (this.gridSize + 1) * this.tileHeight * 2;

        // Set canvas dimensions
        this.canvas.width = this.canvasWidth;
        this.canvas.height = this.canvasHeight;

        // Set canvas background color
        this.canvas.style.backgroundColor = this.canvasBackgroundColor;

        // Center the grid on the canvas
        this.offsetX = this.canvasWidth / 2;
        this.offsetY = this.tileHeight;
    },
    setGridSize: function (size) {
        this.gridSize = size;
        this.canvasWidth = (this.gridSize + 1) * this.tileSize * 2;
        this.canvasHeight = (this.gridSize + 1) * this.tileHeight * 2;
        this.canvas.width = this.canvasWidth;
        this.canvas.height = this.canvasHeight;
        this.offsetX = this.canvasWidth / 2;
        this.offsetY = this.tileHeight;
    },
    isPrimaryCell: (x, y) => (x + y) % 2 === 0,
    gridToIso: function (x, y) {
        const isoX = (x - y) * this.tileSize;
        const isoY = (x + y) * this.tileHeight;
        return {
            x: this.offsetX + isoX,
            y: this.offsetY + isoY
        };
    },
    getNormalCellColor: function (x, y) {
        return this.isPrimaryCell(x, y) ? this.primaryCellColor : this.secondaryCellColor;
    },
    getCellColor: function (x, y) {
        if (this.cells[x][y] === this.cellType.NORMAL) {
            return this.cellTypeColor[this.cells[x][y]][this.isPrimaryCell(x, y) ? 0 : 1];
        } else {
            return this.cellTypeColor[this.cells[x][y]];
        }
    },
    drawCell: function (x, y, color) {
        const center = this.gridToIso(x, y);
        const halfWidth = this.tileSize;
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        // Top point
        this.ctx.moveTo(center.x, center.y);
        // Right point
        this.ctx.lineTo(center.x + halfWidth, center.y + this.tileHeight);
        // Bottom point
        this.ctx.lineTo(center.x, center.y + 2 * this.tileHeight);
        // Left point
        this.ctx.lineTo(center.x - halfWidth, center.y + this.tileHeight);
        // Close the path
        this.ctx.closePath();
        this.ctx.fill();
    },
    draw: function () {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let x = 0; x < this.gridSize; x++) {
            for (let y = 0; y < this.gridSize; y++) {
                this.drawCell(x, y, this.getCellColor(x, y));
            }
        }
    },
    getGridXY: function (clickEvent) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = clickEvent.clientX - rect.left;
        const mouseY = clickEvent.clientY - rect.top;

        console.log({ mouseX, mouseY });

        // Convert screen coordinates back to grid coordinates
        const screenX = mouseX - this.offsetX;
        const screenY = mouseY - this.offsetY;

        console.log({ screenX, screenY });

        // Inverse isometric transformation
        const gridX = Math.floor((screenX / this.tileSize + screenY / this.tileHeight) / 2);
        const gridY = Math.floor((screenY / this.tileHeight - screenX / this.tileSize) / 2);

        return { X: gridX, Y: gridY };
    },
    highlightCellByCellType: function (event, cellType) {
        let coord = grid.getGridXY(event);
        this.cells[coord.X][coord.Y] = cellType;
        this.highlightCell(event);
    },
    highlightCell: function (event) {
        let gridCoord = this.getGridXY(event);

        // Inverse isometric transformation
        const gridX = gridCoord.X;
        const gridY = gridCoord.Y;

        console.log({ gridX, gridY });
        console.log('cells', this.cells);

        // Check if click is within grid bounds
        if (this.isInBounds(gridX, gridY)) {
            // Redraw grid
            this.draw();
            console.log(`Cell clicked: (${gridX}, ${gridY})`);
        }
    },
    isInBounds: function (x, y) {
        return x >= 0 && x < this.gridSize && y >= 0 && y < this.gridSize;
    }
}

function initIsometricGrid(config = {}) {
    // Extract config values with defaults
    let defaultConfig = {
        gridCanvasSelector: 'gridCanvas',
        lineWidth: 1,
        lineColor: '#000000',
        gridSize: 20,
        tileSize: 40,
        primaryCellColor: '#958e67',
        secondaryCellColor: '#8d865d',
    };

    config = { ...defaultConfig, ...config };

    const grid = Object.create(gridPrototype);
    grid.init(config);
    grid.draw();

    return grid;
}