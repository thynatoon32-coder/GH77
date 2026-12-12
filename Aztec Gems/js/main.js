// Simpan sebagai: aztec-gems-mobile/js/main.js
(() => {
  window.coinSystem = new VirtualCoinSystem();
  window.soundEngine = new SoundEngine();

  const phaserConfig = {
    type: Phaser.AUTO,
    parent: 'phaser-container',
    width: 1280,
    height: 720,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    backgroundColor: '#05111d',
    scene: [AztecGemsScene]
  };

  const game = new Phaser.Game(phaserConfig);
  let activeScene = null;
  let spaceTurboActive = false;

  // DOM elements
  const elCredit = document.getElementById('hud-credit');
  const elBet = document.getElementById('hud-bet');
  const elHint = document.getElementById('hint-banner');
  const elWinToast = document.getElementById('win-toast');
  const elSpinBtn = document.getElementById('btn-spin');
  const elSpinBadge = document.getElementById('spin-sub-badge');
  const elAutoBtn = document.getElementById('btn-auto');
  const elAutoLabel = document.getElementById('auto-label');
  const elBetMinus = document.getElementById('btn-bet-minus');
  const elBetPlus = document.getElementById('btn-bet-plus');
  const elTurboBtn = document.getElementById('btn-turbo');
  const elTurboDot = document.getElementById('turbo-indicator');
  const elSoundBtn = document.getElementById('btn-sound');
  const elFullscreenBtn = document.getElementById('btn-fullscreen');
  const elHistoryBtn = document.getElementById('btn-history');
  const elInfoBtn = document.getElementById('btn-info');
  const elMenuBtn = document.getElementById('btn-menu');
  const elTopupBtn = document.getElementById('btn-topup');
  const elClearHistoryBtn = document.getElementById('btn-clear-history');
  const elHistoryList = document.getElementById('history-list');

  function syncHud() {
    elCredit.textContent = window.coinSystem.formatCoins(window.coinSystem.balance);
    elBet.textContent = window.coinSystem.formatCoins(window.coinSystem.getBet());

    const locked = activeScene ? activeScene.isSpinning : false;
    elBetMinus.disabled = locked || window.coinSystem.betIndex === 0;
    elBetPlus.disabled = locked || window.coinSystem.betIndex === window.coinSystem.betLevels.length - 1;
    elSpinBtn.classList.toggle('spinning', locked);
  }

  function renderHistory() {
    const rows = window.coinSystem.history;
    if (!rows.length) {
      elHistoryList.innerHTML = '<div class="history-row"><span>Belum ada riwayat putaran.</span></div>';
      return;
    }

    elHistoryList.innerHTML = rows.map((item) => {
      const winClass = item.win > 0 ? 'history-win' : 'history-loss';
      const label = item.note
        ? `<strong>${item.note}</strong> (${item.time})`
        : `Taruhan ${window.coinSystem.formatCoins(item.bet)} • ${item.multiplier}X${item.tumbles > 0 ? ` • Tumble ×${item.tumbles}` : ''} (${item.time})`;
      const rightText = item.win > 0
        ? `+${window.coinSystem.formatCoins(item.win)} Koin`
        : `-${window.coinSystem.formatCoins(item.bet)} Koin`;
      return `<div class="history-row"><span>${label}</span><span class="${winClass}">${rightText}</span></div>`;
    }).join('');
  }

  function openModal(id) {
    window.soundEngine.playClick();
    if (id === 'modal-history') renderHistory();
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    window.soundEngine.playClick();
    document.getElementById(id).classList.add('hidden');
  }

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  // Spin & Auto Spin handlers
  elSpinBtn.addEventListener('click', () => {
    if (!activeScene) return;
    if (activeScene.autoRemaining > 0) {
      activeScene.stopAutoSpins();
      return;
    }
    activeScene.triggerSpin();
  });

  elAutoBtn.addEventListener('click', () => {
    if (!activeScene) return;
    if (activeScene.autoRemaining > 0) {
      activeScene.stopAutoSpins();
      return;
    }
    openModal('modal-auto');
  });

  document.querySelectorAll('.auto-pick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const count = Number(btn.dataset.count) || 10;
      closeModal('modal-auto');
      if (activeScene) {
        activeScene.startAutoSpins(count);
      }
    });
  });

  // Bet adjustment (Sudah dibersihkan)
  elBetMinus.addEventListener('click', () => {
    if (activeScene && activeScene.isSpinning) return;
    window.soundEngine.playClick();
    window.coinSystem.decreaseBet();
    syncHud();
  });

  elBetPlus.addEventListener('click', () => {
    if (activeScene && activeScene.isSpinning) return;
    window.soundEngine.playClick();
    window.coinSystem.increaseBet();
    syncHud();
  });

  // Turbo mode toggle
  elTurboBtn.addEventListener('click', () => {
    window.soundEngine.playClick();
    if (!activeScene) return;
    const nextTurbo = !activeScene.turboMode;
    activeScene.setTurbo(nextTurbo);
    elTurboBtn.classList.toggle('active', nextTurbo);
    elTurboDot.textContent = nextTurbo ? 'ON' : 'OFF';
  });

  // Sound toggle
  elSoundBtn.addEventListener('click', () => {
    const on = window.soundEngine.toggle();
    elSoundBtn.textContent = on ? '🔊' : '🔇';
    if (on) window.soundEngine.playClick();
  });

  // Fullscreen toggle compatible with Android & Windows browsers
  elFullscreenBtn.addEventListener('click', async () => {
    window.soundEngine.playClick();
    try {
      if (!document.fullscreenElement) {
        const target = document.documentElement;
        if (target.requestFullscreen) await target.requestFullscreen();
        else if (target.webkitRequestFullscreen) await target.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
      }
    } catch (_) {}
  });

  // Modals & Virtual Coin Top-Up
  elHistoryBtn.addEventListener('click', () => openModal('modal-history'));
  elInfoBtn.addEventListener('click', () => openModal('modal-info'));
  elMenuBtn.addEventListener('click', () => openModal('modal-info'));

  elTopupBtn.addEventListener('click', () => {
    window.soundEngine.playWin(false);
    window.coinSystem.topUp(100000);
    elWinToast.textContent = '+100.000 KOIN VIRTUAL DITAMBAHKAN';
    syncHud();
  });

  elClearHistoryBtn.addEventListener('click', () => {
    window.coinSystem.clearHistory();
    renderHistory();
  });

  // Spacebar support: tap to spin, hold for turbo spin
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!activeScene) return;
      if (e.repeat && !spaceTurboActive) {
        spaceTurboActive = true;
        activeScene.setTurbo(true);
        elTurboBtn.classList.add('active');
        elTurboDot.textContent = 'TURBO';
      }
      if (!activeScene.isSpinning && activeScene.autoRemaining === 0) {
        activeScene.triggerSpin();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && spaceTurboActive) {
      spaceTurboActive = false;
      if (activeScene) {
        activeScene.setTurbo(false);
      }
      elTurboBtn.classList.remove('active');
      elTurboDot.textContent = 'OFF';
    }
  });

  // Scene events
  window.addEventListener('aztec:sceneReady', () => {
    activeScene = game.scene.getScene('AztecGemsScene');
    syncHud();
  });

  window.addEventListener('aztec:spinStarted', () => {
    elWinToast.textContent = '';
    elHint.textContent = activeScene && activeScene.turboMode ? 'SPIN TURBO AKTIF...' : 'MEMUTAR REEL...';
    syncHud();
  });

  window.addEventListener('aztec:spinCompleted', (e) => {
    const { win, multiplier, tumbles } = e.detail;
    elHint.textContent = 'TAHAN SPASI UNTUK SPIN TURBO';
    if (win > 0) {
      const tumbleNote = tumbles > 0 ? ` • TUMBLE ×${tumbles}` : '';
      elWinToast.textContent = `MENANG +${window.coinSystem.formatCoins(win)} (${multiplier}X${tumbleNote})`;
    } else {
      elWinToast.textContent = '';
    }
    syncHud();
  });

  window.addEventListener('aztec:autoChanged', (e) => {
    const rem = e.detail.remaining;
    if (rem > 0) {
      elAutoBtn.classList.add('active');
      elAutoLabel.textContent = `STOP (${rem})`;
      elSpinBadge.textContent = String(rem);
    } else {
      elAutoBtn.classList.remove('active');
      elAutoLabel.textContent = 'MAIN OTOMATIS';
      elSpinBadge.textContent = '';
    }
  });

  window.addEventListener('aztec:insufficientCoins', (e) => {
    elWinToast.textContent = `Saldo koin kurang dari taruhan ${window.coinSystem.formatCoins(e.detail.bet)}. Klik +100K untuk isi ulang!`;
    syncHud();
  });

  // Sinkronisasi real-time jika saldo diubah dari Admin atau tab Lobby
  window.addEventListener('balanceUpdated', () => {
    syncHud();
    if (!document.getElementById('modal-history').classList.contains('hidden')) {
      renderHistory();
    }
  });

  syncHud();
})();