const GRID_SIZE = 5;
const PUZZLE_IMAGE_URL = 'https://drive.google.com/uc?export=view&id=1AD1KPQEOaqzIvfRqPHUyqwLcFIyGZQO5';

class PuzzleGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.canvasWidth = 500;
        this.canvasHeight = 500;
        this.canvas.width = this.canvasWidth;
        this.canvas.height = this.canvasHeight;

        this.gridSize = GRID_SIZE;
        this.tileSize = this.canvasWidth / this.gridSize;

        this.image = null;
        this.pieces = [];
        this.grid = [];
        this.draggingPiece = null;
        this.offset = { x: 0, y: 0 };

        this.loadImage();
        this.setupEventListeners();
    }

    loadImage() {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            this.image = img;
            this.initializePuzzle();
        };
        img.onerror = () => {
            console.error('Failed to load image');
            this.ctx.fillStyle = '#ccc';
            this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
            this.ctx.fillStyle = '#999';
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Failed to load image', this.canvasWidth / 2, this.canvasHeight / 2);
        };
        img.src = PUZZLE_IMAGE_URL;
    }

    initializePuzzle() {
        this.pieces = [];
        this.grid = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(null));

        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const piece = {
                    id: row * this.gridSize + col,
                    row: row,
                    col: col,
                    x: Math.random() * (this.canvasWidth - this.tileSize),
                    y: Math.random() * (this.canvasHeight - this.tileSize),
                    placed: false,
                    width: this.tileSize,
                    height: this.tileSize
                };
                this.pieces.push(piece);
            }
        }

        this.shufflePuzzle();
    }

    shufflePuzzle() {
        this.pieces.forEach(piece => {
            piece.x = Math.random() * (this.canvasWidth - this.tileSize);
            piece.y = Math.random() * (this.canvasHeight - this.tileSize);
            piece.placed = false;
        });
        this.draw();
    }

    resetGame() {
        this.grid = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(null));
        this.shufflePuzzle();
        document.getElementById('pieceCount').textContent = '0';
        document.getElementById('message').textContent = '';
    }

    getPieceAt(x, y) {
        for (let i = this.pieces.length - 1; i >= 0; i--) {
            const piece = this.pieces[i];
            if (x >= piece.x && x <= piece.x + piece.width &&
                y >= piece.y && y <= piece.y + piece.height) {
                return piece;
            }
        }
        return null;
    }

    snapToGrid(piece) {
        const gridX = Math.round(piece.x / this.tileSize);
        const gridY = Math.round(piece.y / this.tileSize);

        if (gridX >= 0 && gridX < this.gridSize && gridY >= 0 && gridY < this.gridSize) {
            // Check if this position is correct for this piece
            if (gridX === piece.col && gridY === piece.row) {
                piece.x = gridX * this.tileSize;
                piece.y = gridY * this.tileSize;
                piece.placed = true;
                this.grid[gridY][gridX] = piece;
                return true;
            }
        }
        return false;
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));
    }

    onMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.startDrag(x, y);
    }

    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.updateDrag(x, y);
    }

    onMouseUp(e) {
        this.endDrag();
    }

    onTouchStart(e) {
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        this.startDrag(x, y);
    }

    onTouchMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        this.updateDrag(x, y);
    }

    onTouchEnd(e) {
        this.endDrag();
    }

    startDrag(x, y) {
        this.draggingPiece = this.getPieceAt(x, y);
        if (this.draggingPiece) {
            this.offset.x = x - this.draggingPiece.x;
            this.offset.y = y - this.draggingPiece.y;
            this.draggingPiece.placed = false;
        }
    }

    updateDrag(x, y) {
        if (this.draggingPiece) {
            this.draggingPiece.x = x - this.offset.x;
            this.draggingPiece.y = y - this.offset.y;
            this.draw();
        }
    }

    endDrag() {
        if (this.draggingPiece) {
            this.snapToGrid(this.draggingPiece);
            this.draggingPiece = null;
            this.updatePieceCount();
            this.checkWin();
            this.draw();
        }
    }

    updatePieceCount() {
        const placed = this.pieces.filter(p => p.placed).length;
        document.getElementById('pieceCount').textContent = placed;
    }

    checkWin() {
        const allPlaced = this.pieces.every(p => p.placed);
        if (allPlaced) {
            document.getElementById('message').textContent = '🎉 Congratulations! Puzzle Complete!';
        }
    }

    draw() {
        this.ctx.fillStyle = '#f5f5f5';
        this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

        // Draw grid lines
        this.ctx.strokeStyle = '#ddd';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.gridSize; i++) {
            const pos = i * this.tileSize;
            this.ctx.beginPath();
            this.ctx.moveTo(pos, 0);
            this.ctx.lineTo(pos, this.canvasHeight);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, pos);
            this.ctx.lineTo(this.canvasWidth, pos);
            this.ctx.stroke();
        }

        // Draw pieces
        if (this.image) {
            this.pieces.forEach(piece => {
                const srcX = piece.col * this.tileSize;
                const srcY = piece.row * this.tileSize;

                this.ctx.drawImage(
                    this.image,
                    srcX, srcY, this.tileSize, this.tileSize,
                    piece.x, piece.y, piece.width, piece.height
                );

                // Draw border
                this.ctx.strokeStyle = piece.placed ? '#4CAF50' : '#333';
                this.ctx.lineWidth = piece.placed ? 3 : 2;
                this.ctx.strokeRect(piece.x, piece.y, piece.width, piece.height);

                // Highlight dragging piece
                if (piece === this.draggingPiece) {
                    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
                    this.ctx.shadowBlur = 10;
                    this.ctx.shadowOffsetX = 5;
                    this.ctx.shadowOffsetY = 5;
                }
            });

            this.ctx.shadowColor = 'transparent';
        }
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    window.game = new PuzzleGame('gameCanvas');
});
