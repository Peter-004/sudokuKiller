// Professional Sudoku Solver with Optimal Algorithm
class SudokuSolver {
  constructor() {
    this.board = Array(9).fill().map(() => Array(9).fill(0));
    this.initialBoard = Array(9).fill().map(() => Array(9).fill(0));
    this.cells = [];
    this.solution = null;
  }

  log(message) {
    console.log('🎯 Solver:', message);
  }

  // Parse the board from DOM
  parseBoard() {
    const boardContainer = document.querySelector('[class*="css-"][size="365"]');
    if (!boardContainer) return false;

    const cells = boardContainer.children;
    if (cells.length < 81) return false;

    this.cells = [];
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        const index = i * 9 + j;
        const cell = cells[index];
        this.cells.push(cell);
        
        const numberDiv = cell.querySelector('[class*="css-"][color]');
        if (numberDiv && numberDiv.textContent && numberDiv.textContent.match(/[1-9]/)) {
          const num = parseInt(numberDiv.textContent);
          this.board[i][j] = num;
          this.initialBoard[i][j] = num;
        } else {
          this.board[i][j] = 0;
          this.initialBoard[i][j] = 0;
        }
      }
    }
    return true;
  }

  // OPTIMAL SOLVING ALGORITHM - Dancing Links / Algorithm X (converted to backtracking with heuristics)
  solveSudoku() {
    // Create a deep copy of the board
    const board = this.board.map(row => [...row]);
    
    // Find all empty cells with their candidates
    const emptyCells = [];
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (board[i][j] === 0) {
          const candidates = this.getCandidates(board, i, j);
          emptyCells.push({
            row: i,
            col: j,
            candidates: candidates,
            score: candidates.length
          });
        }
      }
    }

    // Sort by number of candidates (fewest first) - Minimum Remaining Values heuristic
    emptyCells.sort((a, b) => a.score - b.score);

    // Use backtracking with forward checking
    const solve = (index) => {
      if (index >= emptyCells.length) return true;
      
      const cell = emptyCells[index];
      const { row, col } = cell;
      
      // Get current candidates (might have changed)
      const candidates = this.getCandidates(board, row, col);
      
      for (const num of candidates) {
        board[row][col] = num;
        
        if (solve(index + 1)) {
          return true;
        }
        
        board[row][col] = 0;
      }
      
      return false;
    };

    if (solve(0)) {
      this.solution = board;
      return true;
    }
    
    return false;
  }

  // Get candidates for a specific board state
  getCandidates(board, row, col) {
    if (board[row][col] !== 0) return [];
    
    const candidates = [];
    const used = new Array(10).fill(false);
    
    // Check row
    for (let j = 0; j < 9; j++) {
      if (j !== col && board[row][j] !== 0) {
        used[board[row][j]] = true;
      }
    }
    
    // Check column
    for (let i = 0; i < 9; i++) {
      if (i !== row && board[i][col] !== 0) {
        used[board[i][col]] = true;
      }
    }
    
    // Check box
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const r = startRow + i;
        const c = startCol + j;
        if (r !== row && c !== col && board[r][c] !== 0) {
          used[board[r][c]] = true;
        }
      }
    }
    
    for (let num = 1; num <= 9; num++) {
      if (!used[num]) candidates.push(num);
    }
    
    return candidates;
  }

  // Find next logical number (for solve next)
  findNextNumber() {
    // First try to find a naked single
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (this.board[i][j] === 0) {
          const candidates = this.getCandidates(this.board, i, j);
          if (candidates.length === 1) {
            return { row: i, col: j, num: candidates[0] };
          }
        }
      }
    }
    
    // If no naked singles, use the full solution to find one number
    if (!this.solution) {
      this.solveSudoku();
    }
    
    if (this.solution) {
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          if (this.board[i][j] === 0 && this.solution[i][j] !== 0) {
            return { row: i, col: j, num: this.solution[i][j] };
          }
        }
      }
    }
    
    return null;
  }

  // Simulate real user input
  async simulateRealUserInput(cell, number) {
    try {
      // Click the cell
      cell.scrollIntoView({ behavior: 'smooth', block: 'center' });
      cell.click();
      await this.delay(30);
      
      // Try to find and click the number button
      const buttons = document.querySelectorAll('div[class*="css-"]');
      for (let btn of buttons) {
        if (btn.textContent === number.toString() && 
            btn.children.length === 0 && 
            window.getComputedStyle(btn).cursor === 'pointer') {
          btn.click();
          await this.delay(20);
          break;
        }
      }
      
      // Simulate keyboard input
      const keyEvent = new KeyboardEvent('keydown', {
        key: number.toString(),
        code: `Digit${number}`,
        keyCode: 48 + number,
        which: 48 + number,
        bubbles: true,
        cancelable: true,
        composed: true
      });
      cell.dispatchEvent(keyEvent);
      
      // Trigger input event
      const inputEvent = new Event('input', { bubbles: true });
      cell.dispatchEvent(inputEvent);
      
      // Visual feedback
      cell.style.backgroundColor = 'rgba(76, 175, 80, 0.2)';
      cell.style.transition = 'background-color 0.3s';
      setTimeout(() => {
        cell.style.backgroundColor = '';
      }, 500);
      
      return true;
    } catch (error) {
      this.log(`Input error: ${error}`);
      return false;
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Full solve - solves entire puzzle instantly
  async fullSolve() {
    this.log('Solving full puzzle...');
    
    if (!this.parseBoard()) {
      this.showNotification('Could not parse board', 'error');
      return;
    }
    
    const initialBoard = this.board.map(row => [...row]);
    
    if (this.solveSudoku()) {
      this.log('Solution found! Inserting numbers...');
      
      let inserted = 0;
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          if (initialBoard[i][j] === 0 && this.solution[i][j] !== 0) {
            const index = i * 9 + j;
            const cell = this.cells[index];
            
            await this.simulateRealUserInput(cell, this.solution[i][j]);
            inserted++;
            
            // Small delay to look natural
            await this.delay(20);
          }
        }
      }
      
      this.showNotification(`Solved! ${inserted} numbers inserted`, 'success');
    } else {
      this.showNotification('Could not solve puzzle', 'error');
    }
  }

  // Solve next number
  async solveNext() {
    this.log('Finding next number...');
    
    if (!this.parseBoard()) {
      this.showNotification('Could not parse board', 'error');
      return;
    }
    
    const next = this.findNextNumber();
    
    if (next) {
      const { row, col, num } = next;
      const index = row * 9 + col;
      const cell = this.cells[index];
      
      await this.simulateRealUserInput(cell, num);
      this.showNotification(`Inserted ${num}`, 'success');
    } else {
      this.showNotification('No more moves', 'error');
    }
  }

  // Reset board
  async reset() {
    this.log('Resetting board...');
    
    if (!this.parseBoard()) return;
    
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (this.initialBoard[i][j] === 0 && this.board[i][j] !== 0) {
          const index = i * 9 + j;
          const cell = this.cells[index];
          
          cell.click();
          await this.delay(10);
          
          const deleteEvent = new KeyboardEvent('keydown', {
            key: 'Backspace',
            keyCode: 8,
            which: 8,
            bubbles: true,
            cancelable: true
          });
          cell.dispatchEvent(deleteEvent);
          await this.delay(5);
        }
      }
    }
    
    this.showNotification('Board reset', 'success');
  }

  // Show notification
  showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 24px;
      background: ${type === 'success' ? '#4CAF50' : '#f44336'};
      color: white;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      font-weight: bold;
      z-index: 9999;
      animation: slideIn 0.3s ease, fadeOut 0.3s ease 1.7s forwards;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    // Add animation styles if not present
    if (!document.getElementById('solver-styles')) {
      const style = document.createElement('style');
      style.id = 'solver-styles';
      style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
  }
}

// Initialize solver
const solver = new SudokuSolver();

// Listen for messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'solveFull') {
    solver.fullSolve();
  } else if (request.action === 'solveNext') {
    solver.solveNext();
  } else if (request.action === 'reset') {
    solver.reset();
  }
  sendResponse({received: true});
});

console.log('✅ Professional UsDoku Solver loaded');