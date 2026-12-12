// Simpan sebagai: aztec-gems-mobile/js/coinSystem.js
class VirtualCoinSystem {
  constructor() {
    this.betLevels = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 250000];
    this.betIndex = 1; // Default taruhan 2.000
  }

  get balance() {
    return window.GameSync ? Number(window.GameSync.getBalance()) : 100000;
  }

  set balance(val) {
    if (window.GameSync) {
      window.GameSync.setExactBalance(Number(val));
    }
  }

  get coins() {
    return this.balance;
  }

  set coins(val) {
    this.balance = val;
  }

  get history() {
    if (!window.GameSync) return [];
    return (window.GameSync.getData().history || []).map((item) => ({
      time: item.time,
      note: item.note || item.game || 'Putaran',
      bet: Number(item.bet || (item.amount < 0 ? Math.abs(item.amount) : 0)),
      win: Number(item.win || (item.amount > 0 ? item.amount : 0)),
      multiplier: 1,
      tumbles: 0
    }));
  }

  formatCoins(num) {
    return Number(num || 0).toLocaleString('id-ID');
  }

  getBalance() {
    return this.balance;
  }

  getBet() {
    return this.betLevels[this.betIndex] || 2000;
  }

  increaseBet() {
    if (this.betIndex < this.betLevels.length - 1) this.betIndex++;
    return this.getBet();
  }

  decreaseBet() {
    if (this.betIndex > 0) this.betIndex--;
    return this.getBet();
  }

  canBet(amount) {
    const bet = amount !== undefined ? Number(amount) : this.getBet();
    return this.balance >= bet;
  }

  hasEnough(amount) {
    return this.canBet(amount);
  }

  // Semua variasi pemotongan saldo taruhan
  deductBet(amount) {
    const bet = amount !== undefined ? Number(amount) : this.getBet();
    if (!this.canBet(bet)) return false;
    if (window.GameSync) {
      window.GameSync.updateBalance(-bet, 'Aztec Gems - Spin Bet', { game: 'Aztec Gems', bet });
    }
    return true;
  }

  placeBet(amount) { return this.deductBet(amount); }
  spendBet(amount) { return this.deductBet(amount); }
  spendCoins(amount) { return this.deductBet(amount); }
  bet(amount) { return this.deductBet(amount); }

  // Semua variasi penambahan saldo kemenangan
  addWin(amount, meta = {}) {
    const win = Number(amount || 0);
    if (win > 0 && window.GameSync) {
      window.GameSync.updateBalance(win, 'Aztec Gems - Spin Win', { game: 'Aztec Gems', ...meta });
    }
    return this.balance;
  }

  winCoins(amount, meta) { return this.addWin(amount, meta); }
  creditWin(amount, meta) { return this.addWin(amount, meta); }
  addCoins(amount, meta) { return this.addWin(amount, meta); }

  recordSpin() {
    window.dispatchEvent(new Event('balanceUpdated'));
  }

  topUp(amount = 100000) {
    if (window.GameSync) {
      window.GameSync.updateBalance(Number(amount), 'Aztec Gems - TopUp +100K', { game: 'Aztec Gems' });
    }
    return this.balance;
  }

  clearHistory() {
    if (window.GameSync) {
      const data = window.GameSync.getData();
      data.history = [];
      window.GameSync.saveData(data);
    }
  }
}

window.VirtualCoinSystem = VirtualCoinSystem;