// Simpan sebagai: aztec-gems-mobile/js/coinSystem.js
class VirtualCoinSystem {
  constructor() {
    this.betLevels = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 250000];
    this.betIndex = 1; // Default taruhan 2.000
    this.storageKey = 'virtual_game_platform_data';
  }

  // Ambil saldo langsung dari GameSync (balance-sync.js)
  get balance() {
    if (window.GameSync && typeof window.GameSync.getBalance === 'function') {
      return Number(window.GameSync.getBalance()) || 0;
    }
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw).balance ?? 100000) : 100000;
    } catch {
      return 100000;
    }
  }

  set balance(val) {
    const diff = Number(val) - this.balance;
    if (diff !== 0) {
      this._syncUpdate(diff, 'Aztec Gems - Penyesuaian Saldo');
    }
  }

  get history() {
    if (window.GameSync && typeof window.GameSync.getData === 'function') {
      const rawHistory = window.GameSync.getData().history || [];
      return rawHistory.map((item) => ({
        time: item.time,
        note: item.note,
        bet: item.amount < 0 ? Math.abs(item.amount) : 0,
        win: item.amount > 0 ? item.amount : 0,
        multiplier: 1,
        tumbles: 0
      }));
    }
    return [];
  }

  _syncUpdate(amount, note) {
    if (window.GameSync && typeof window.GameSync.updateBalance === 'function') {
      window.GameSync.updateBalance(amount, note);
      return;
    }
    let data = { username: 'Player01', balance: 100000, history: [] };
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) data = JSON.parse(raw);
    } catch {}
    data.balance = Math.max(0, (data.balance || 0) + amount);
    data.history = data.history || [];
    data.history.unshift({
      time: new Date().toLocaleTimeString('id-ID'),
      amount,
      note
    });
    localStorage.setItem(this.storageKey, JSON.stringify(data));
    window.dispatchEvent(new Event('balanceUpdated'));
  }

  formatCoins(num) {
    return Number(num || 0).toLocaleString('id-ID');
  }

  getBet() {
    return this.betLevels[this.betIndex] || 2000;
  }

  increaseBet() {
    if (this.betIndex < this.betLevels.length - 1) {
      this.betIndex++;
    }
  }

  decreaseBet() {
    if (this.betIndex > 0) {
      this.betIndex--;
    }
  }

  canBet(amount) {
    const bet = amount !== undefined ? Number(amount) : this.getBet();
    return this.balance >= bet;
  }

  // Dipanggil oleh gameScene.js / slotEngine.js saat mulai spin
  deductBet(amount) {
    const bet = amount !== undefined ? Number(amount) : this.getBet();
    if (!this.canBet(bet)) return false;
    this._syncUpdate(-bet, `Aztec Gems - Taruhan ${this.formatCoins(bet)}`);
    return true;
  }

  // Dipanggil oleh gameScene.js / slotEngine.js saat menang
  addWin(amount, meta = {}) {
    const win = Number(amount || 0);
    if (win > 0) {
      const multText = meta.multiplier ? ` (${meta.multiplier}X)` : '';
      this._syncUpdate(win, `Aztec Gems - Menang${multText}`);
    }
    return this.balance;
  }

  recordSpin(bet, win, multiplier = 1, tumbles = 0) {
    // Riwayat sudah otomatis dicatat lewat deductBet & addWin di GameSync
    window.dispatchEvent(new Event('balanceUpdated'));
  }

  topUp(amount = 100000) {
    this._syncUpdate(Number(amount), 'Aztec Gems - Isi Ulang +100K');
    return this.balance;
  }

  clearHistory() {
    if (window.GameSync && typeof window.GameSync.getData === 'function') {
      const data = window.GameSync.getData();
      data.history = [];
      window.GameSync.saveData(data);
    }
  }
}

window.VirtualCoinSystem = VirtualCoinSystem;