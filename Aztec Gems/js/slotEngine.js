class AztecSlotEngine {
  constructor() {
    this.cols = 3;
    this.rows = 3;
    this.symbols = ['red-square', 'purple-gem', 'gold-triangle'];

    // Base payout multiplier (multiplied by bet and active round multiplier)
    this.basePaytable = {
      'red-square': 5,
      'purple-gem': 3,
      'gold-triangle': 2
    };

    // 5 lines on 3x3 grid: 3 horizontal rows + 2 diagonals
    this.payLines = [
      [[0, 0], [1, 0], [2, 0]], // Top row
      [[0, 1], [1, 1], [2, 1]], // Middle row
      [[0, 2], [1, 2], [2, 2]], // Bottom row
      [[0, 0], [1, 1], [2, 2]], // Diagonal TL -> BR
      [[0, 2], [1, 1], [2, 0]]  // Diagonal BL -> TR
    ];

    // Multiplier pool shown on the right vertical panel
    this.multiplierPool = [2, 3, 5, 8, 10, 15];
  }

  randomSymbol() {
    const r = Math.random();
    if (r < 0.34) return 'gold-triangle';
    if (r < 0.70) return 'purple-gem';
    return 'red-square';
  }

  generateGrid() {
    const grid = [];
    for (let c = 0; c < this.cols; c++) {
      const colArr = [];
      for (let r = 0; r < this.rows; r++) {
        colArr.push(this.randomSymbol());
      }
      grid.push(colArr);
    }
    return grid;
  }

  rollActiveMultipliers() {
    // Picks 3 distinct-feeling multipliers for the 3 right-column slots
    const shuffled = [...this.multiplierPool].sort(() => Math.random() - 0.5);
    return [shuffled[0], shuffled[1], shuffled[2]];
  }

  evaluateGrid(grid) {
    const winningCells = new Set();
    const matchedLines = [];
    let rawPayFactor = 0;

    this.payLines.forEach((line, lineIdx) => {
      const [c0, r0] = line[0];
      const [c1, r1] = line[1];
      const [c2, r2] = line[2];
      const s0 = grid[c0][r0];
      const s1 = grid[c1][r1];
      const s2 = grid[c2][r2];

      if (s0 && s0 === s1 && s1 === s2) {
        const pay = this.basePaytable[s0] || 2;
        rawPayFactor += pay;
        matchedLines.push({ lineIdx, symbol: s0, pay, cells: line });
        line.forEach(([c, r]) => winningCells.add(`${c},${r}`));
      }
    });

    // Full 9-of-a-kind board bonus
    let fullBoardBonus = 0;
    const firstSym = grid[0][0];
    if (firstSym) {
      let allSame = true;
      for (let c = 0; c < this.cols; c++) {
        for (let r = 0; r < this.rows; r++) {
          if (grid[c][r] !== firstSym) {
            allSame = false;
            break;
          }
        }
      }
      if (allSame) {
        fullBoardBonus = (this.basePaytable[firstSym] || 2) * 3;
      }
    }

    const parsedWins = Array.from(winningCells).map((key) => {
      const [c, r] = key.split(',').map(Number);
      return { col: c, row: r };
    });

    return {
      hasWin: parsedWins.length > 0,
      rawPayFactor: rawPayFactor + fullBoardBonus,
      matchedLines,
      winningCells: parsedWins,
      fullBoardBonus
    };
  }

  applyTumble(grid, winningCells) {
    const toRemove = new Set(winningCells.map((cell) => `${cell.col},${cell.row}`));
    const nextGrid = [];
    const droppedCells = [];

    for (let c = 0; c < this.cols; c++) {
      const survivors = [];
      for (let r = this.rows - 1; r >= 0; r--) {
        if (!toRemove.has(`${c},${r}`)) {
          survivors.unshift(grid[c][r]);
        }
      }
      const missingCount = this.rows - survivors.length;
      const newTopSymbols = [];
      for (let i = 0; i < missingCount; i++) {
        newTopSymbols.push(this.randomSymbol());
      }
      const mergedCol = [...newTopSymbols, ...survivors];
      nextGrid.push(mergedCol);

      for (let r = 0; r < this.rows; r++) {
        const isFresh = r < missingCount;
        droppedCells.push({
          col: c,
          row: r,
          symbol: mergedCol[r],
          isFresh
        });
      }
    }

    return { nextGrid, droppedCells };
  }
}
