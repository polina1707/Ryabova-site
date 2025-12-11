const PIECES = ["голова.png", "тело.png", "ноги.png", "хвост.png", "бревно.png"];
const SNAP_DISTANCE = 10;

const CONNECTIONS = {
    "тело": { "голова": [-44, -69], "ноги": [45, 75], "бревно": [-45, 57]},
    "ноги": { "хвост": [108, 7] }
};

const PIECE_SIZES = {
    "голова": [200, 200], "тело": [200, 300], "ноги": [250, 150],
    "хвост": [150, 100], "бревно": [180, 120]
};

const SCALE = 0.4;
let pieces = []; 
let isDragging = false;
let dragGroup = [];

const container = document.getElementById("game-container");
const success = document.getElementById("success-animation");
const restartBtn = document.getElementById("restart-btn");

// Поворот вектора на угол
function rotate([dx, dy], angle) {
    const rad = angle * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return [dx * cos - dy * sin, dx * sin + dy * cos];
}

function distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

function getPosition(el) {
    return {
        x: parseFloat(el.style.left) || 0,
        y: parseFloat(el.style.top) || 0,
        rot: parseInt(el.dataset.rot) || 0
    };
}

function setPosition(el, x, y) {
    el.style.left = x + 'px';
    el.style.top = y + 'px';
}

function updateTransform(el) {
    el.style.transform = `translate(-50%, -50%) rotate(${el.dataset.rot}deg) scale(${SCALE})`;
}

function findGroup(startPiece) {
    const group = [startPiece];
    const visited = new Set([startPiece]);
    
    function findConnections(piece) {
        pieces.forEach(other => {
            if (!visited.has(other)) {
                const parent = piece.dataset.id;
                const child = other.dataset.id;
                
                if ((CONNECTIONS[parent]?.[child] && other.parent === piece) ||
                    (CONNECTIONS[child]?.[parent] && piece.parent === other)) {
                    group.push(other);
                    visited.add(other);
                    findConnections(other);
                }
            }
        });
    }
    
    findConnections(startPiece);
    return group;
}

function updateConnectedPieces(piece) {
    const pos = getPosition(piece);
    
    pieces.filter(p => p.parent === piece).forEach(child => {
        const connection = CONNECTIONS[piece.dataset.id][child.dataset.id];
        if (connection) {
            const [dx, dy] = rotate(connection, pos.rot);
            setPosition(child, pos.x + dx, pos.y + dy);
            updateConnectedPieces(child);
        }
    });
}

// Проверка соединений
function checkConnections() {
    let connected = false;
    
    pieces.forEach(piece => {
        if (piece.parent) return;
        
        const pos = getPosition(piece);
        
        pieces.forEach(other => {
            if (piece === other || other.parent) return;
            
            for (const [parentId, connections] of Object.entries(CONNECTIONS)) {
                for (const [childId, offset] of Object.entries(connections)) {
                    if ((piece.dataset.id === parentId && other.dataset.id === childId) ||
                        (piece.dataset.id === childId && other.dataset.id === parentId)) {
                        
                        const [dx, dy] = rotate(offset, pos.rot);
                        const targetX = piece.dataset.id === parentId ? pos.x + dx : pos.x - dx;
                        const targetY = piece.dataset.id === parentId ? pos.y + dy : pos.y - dy;
                        
                        const otherPos = getPosition(other);
                        
                        if (distance(targetX, targetY, otherPos.x, otherPos.y) < SNAP_DISTANCE) {
                            if (piece.dataset.id === parentId) {
                                other.parent = piece;
                                setPosition(other, targetX, targetY);
                            } else {
                                piece.parent = other;
                                setPosition(piece, targetX, targetY);
                            }
                            
                            updateConnectedPieces(piece.parent || piece);
                            connected = true;
                            return;
                        }
                    }
                }
            }
        });
    });
    
    return connected;
}

// Создание детали
function createPiece(id, index) {
    const img = document.createElement('img');
    img.src = `img/${id}.png`;
    img.className = 'piece';
    img.dataset.id = id;
    img.dataset.rot = Math.floor(Math.random() * 4) * 90;
    
    const [width, height] = PIECE_SIZES[id];
    const scaledWidth = width * SCALE;
    const scaledHeight = height * SCALE;

    const containerRect = container.getBoundingClientRect();
    const margin = 50;
    const maxX = containerRect.width - scaledWidth - margin;
    const maxY = containerRect.height - scaledHeight - margin;
    
    setPosition(
        img,
        margin + Math.random() * (maxX - margin),
        margin + Math.random() * (maxY - margin)
    );
    
    updateTransform(img);

    img.addEventListener('mousedown', startDrag);
    img.addEventListener('contextmenu', e => {
        e.preventDefault();
        img.dataset.rot = (parseInt(img.dataset.rot) + 90) % 360;
        updateTransform(img);
        if (!img.parent) updateConnectedPieces(img);
    });
    
    return img;
}

// Начало перетаскивания
function startDrag(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    
    const piece = e.target;
    isDragging = true;
    dragGroup = findGroup(piece);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startPositions = dragGroup.map(p => getPosition(p));
    
    piece.style.zIndex = 1000;
    
    function onMove(e) {
        if (!isDragging) return;
        
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        dragGroup.forEach((p, i) => {
            const newX = startPositions[i].x + deltaX;
            const newY = startPositions[i].y + deltaY;
            
            const [width, height] = PIECE_SIZES[p.dataset.id];
            const maxX = container.clientWidth - width * SCALE - 50;
            const maxY = container.clientHeight - height * SCALE - 50;
            
            setPosition(p, 
                Math.max(50, Math.min(newX, maxX)),
                Math.max(50, Math.min(newY, maxY))
            );
        });
    }
    
    function onUp() {
        isDragging = false;
        piece.style.zIndex = '';
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        
        if (checkConnections()) {
            // Проверяем, собран ли весь пазл
            const rootPieces = pieces.filter(p => !p.parent);
            if (rootPieces.length === 1 && findGroup(rootPieces[0]).length === PIECES.length) {
                success.classList.remove('hidden');
                success.classList.add('show');
            }
        }
    }
    
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
}

// Запуск игры
function startGame() {
    container.innerHTML = '';
    success.classList.add('hidden');
    success.classList.remove('show');
    
    pieces = PIECES.map((name, i) => {
        const id = name.replace('.png', '');
        const piece = createPiece(id, i);
        piece.parent = null;
        container.appendChild(piece);
        return piece;
    });
}

restartBtn.addEventListener('click', startGame);
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(startGame, 100);
});