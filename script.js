document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('board');
    const statusElement = document.getElementById('status');
    const resetButton = document.getElementById('reset-button');

    const BOARD_SIZE = 15;
    const PLAYER = 1; // Black
    const AI = 2;     // White

    let boardState;
    let currentPlayer;
    let gameOver;

    const createBoard = () => {
        boardElement.innerHTML = '';
        for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
            const intersection = document.createElement('div');
            intersection.classList.add('intersection');
            intersection.dataset.row = Math.floor(i / BOARD_SIZE);
            intersection.dataset.col = i % BOARD_SIZE;
            boardElement.appendChild(intersection);
        }
    };

    const handleBoardClick = (e) => {
        if (gameOver || currentPlayer !== PLAYER || !e.target.classList.contains('intersection')) {
            return;
        }

        const row = parseInt(e.target.dataset.row);
        const col = parseInt(e.target.dataset.col);

        if (boardState[row][col] !== 0) return;

        makeMove(row, col, PLAYER);

        if (gameOver) return;

        // AI's turn
        currentPlayer = AI;
        statusElement.textContent = "AI is thinking...";
        setTimeout(aiTurn, 500); // Give a slight delay for realism
    };

    const makeMove = (row, col, player) => {
        boardState[row][col] = player;
        placeStone(row, col, player);

        if (checkWin(row, col, player)) {
            gameOver = true;
            statusElement.textContent = `${player === PLAYER ? 'You win!' : 'AI wins!'}`;
        }
    };
    
    const placeStone = (row, col, player) => {
        const stone = document.createElement('div');
        stone.classList.add('stone', player === PLAYER ? 'black' : 'white');
        const intersection = boardElement.querySelector(`[data-row='${row}'][data-col='${col}']`);
        
        stone.style.left = `${intersection.offsetLeft + intersection.offsetWidth / 2}px`;
        stone.style.top = `${intersection.offsetTop + intersection.offsetHeight / 2}px`;

        boardElement.appendChild(stone);
    };

    const aiTurn = () => {
        if (gameOver) return;

        const bestMove = findBestMove();
        makeMove(bestMove.row, bestMove.col, AI);

        if (gameOver) return;

        currentPlayer = PLAYER;
        statusElement.textContent = "Your Turn";
    };

    const findBestMove = () => {
        let bestScore = -Infinity;
        let move = { row: -1, col: -1 };

        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                if (boardState[r][c] === 0) {
                    // Calculate score for this move
                    let score = calculateScore(r, c);
                    if (score > bestScore) {
                        bestScore = score;
                        move = { row: r, col: c };
                    }
                }
            }
        }
        return move;
    };

    const calculateScore = (row, col) => {
        // Prioritize winning move for AI
        boardState[row][col] = AI;
        if (checkWin(row, col, AI)) {
            boardState[row][col] = 0;
            return 100000;
        }
        boardState[row][col] = 0;

        // Prioritize blocking player's winning move
        boardState[row][col] = PLAYER;
        if (checkWin(row, col, PLAYER)) {
            boardState[row][col] = 0;
            return 50000;
        }
        boardState[row][col] = 0;
        
        let score = 0;
        // Add some basic heuristic, e.g., prefer center
        score += (7 - Math.abs(row - 7)) + (7 - Math.abs(col - 7));

        // A simple heuristic to prefer moves adjacent to existing stones
        for(let r_offset = -1; r_offset <= 1; r_offset++) {
            for(let c_offset = -1; c_offset <= 1; c_offset++) {
                if(r_offset === 0 && c_offset === 0) continue;
                const r = row + r_offset;
                const c = col + c_offset;
                if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && boardState[r][c] !== 0) {
                    score += 1;
                }
            }
        }

        return score;
    };


    const checkWin = (row, col, player) => {
        const directions = [
            { r: 0, c: 1 },  // Horizontal
            { r: 1, c: 0 },  // Vertical
            { r: 1, c: 1 },  // Diagonal \
            { r: 1, c: -1 }  // Diagonal /
        ];

        for (const dir of directions) {
            let count = 1;
            // Check in the positive direction
            for (let i = 1; i < 5; i++) {
                const r = row + i * dir.r;
                const c = col + i * dir.c;
                if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && boardState[r][c] === player) {
                    count++;
                } else {
                    break;
                }
            }
            // Check in the negative direction
            for (let i = 1; i < 5; i++) {
                const r = row - i * dir.r;
                const c = col - i * dir.c;
                if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && boardState[r][c] === player) {
                    count++;
                } else {
                    break;
                }
            }
            if (count >= 5) return true;
        }
        return false;
    };

    const resetGame = () => {
        boardState = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
        currentPlayer = PLAYER; // Player (Black) starts
        gameOver = false;
        statusElement.textContent = 'Your Turn';
        const stones = boardElement.querySelectorAll('.stone');
        stones.forEach(stone => stone.remove());
    };

    boardElement.addEventListener('click', handleBoardClick);
    resetButton.addEventListener('click', resetGame);

    createBoard();
    resetGame(); // Initialize the first game
});