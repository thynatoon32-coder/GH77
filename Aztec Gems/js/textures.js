class AztecTextures {
  static generateAll(scene) {
    this.createJungleBackdrop(scene);
    this.createAztecFrameAndBoard(scene);
    this.createTitleBanner(scene);
    this.createSymbolTextures(scene);
    this.createMultiplierTextures(scene);
    this.createParticleTexture(scene);
  }

  static createJungleBackdrop(scene) {
    const w = 1280;
    const h = 720;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Deep nocturnal blue temple sky/canopy gradient
    g.fillGradientStyle(0x040d18, 0x051424, 0x082840, 0x061d30, 1);
    g.fillRect(0, 0, w, h);

    // Volumetric moon/light beams filtering through Aztec canopy
    const beams = [
      { x: 170, w: 95, alpha: 0.08 },
      { x: 470, w: 130, alpha: 0.06 },
      { x: 820, w: 120, alpha: 0.07 },
      { x: 1090, w: 90, alpha: 0.08 }
    ];
    beams.forEach((b) => {
      g.fillStyle(0x38bdf8, b.alpha);
      g.fillTriangle(b.x, 0, b.x + b.w, 0, b.x + b.w + 150, h);
      g.fillTriangle(b.x, 0, b.x + b.w + 150, h, b.x - 90, h);
    });

    // Distant Mayan/Aztec stepped temple silhouette
    g.fillStyle(0x071929, 0.92);
    const steps = 6;
    const baseW = 460;
    for (let i = 0; i < steps; i++) {
      const sw = baseW - i * 54;
      const sh = 38;
      const sx = 640 - sw / 2;
      const sy = 450 - i * sh;
      g.fillRect(sx, sy, sw, sh + 4);
    }

    // Distant dark trees & foliage columns
    const rng = new Phaser.Math.RandomDataGenerator(['aztec-forest-bg']);
    for (let x = -40; x <= w + 40; x += 48) {
      const trunkW = rng.between(12, 26);
      g.fillStyle(0x04101c, 0.95);
      g.fillRect(x, 0, trunkW, h);

      // Leaf clusters along sides
      for (let y = 30; y < h - 60; y += 70) {
        const leafColor = rng.pick([0x09293d, 0x0b354b, 0x072030]);
        g.fillStyle(leafColor, 0.88);
        g.fillEllipse(x + trunkW / 2 + rng.between(-24, 24), y, rng.between(65, 125), rng.between(28, 52));
      }
    }

    // Foreground lush dark blue-teal leaves framing left & right edges
    for (let i = 0; i < 16; i++) {
      const leftSide = i % 2 === 0;
      const lx = leftSide ? rng.between(-20, 175) : rng.between(w - 175, w + 20);
      const ly = rng.between(40, h - 90);
      g.fillStyle(rng.pick([0x0b364d, 0x0f4761, 0x082638]), 0.95);
      g.fillEllipse(lx, ly, rng.between(95, 175), rng.between(34, 62));
      g.lineStyle(1.5, 0x38bdf8, 0.22);
      g.strokeEllipse(lx, ly, 120, 40);
    }

    g.generateTexture('aztec-bg', w, h);
    g.destroy();
  }

  static createAztecFrameAndBoard(scene) {
    // Main golden Aztec outer frame (820 x 470) positioned cleanly above bottom HUD
    const fw = 820;
    const fh = 470;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Outer drop shadow
    g.fillStyle(0x000000, 0.65);
    g.fillRoundedRect(12, 16, fw - 12, fh - 12, 20);

    // Rich gold outer casing
    g.fillGradientStyle(0xfef08a, 0xfacc15, 0xca8a04, 0x854d0e, 1);
    g.fillRoundedRect(0, 0, fw, fh, 18);

    // Inner dark gold relief border
    g.lineStyle(5, 0x713f12, 1);
    g.strokeRoundedRect(10, 10, fw - 20, fh - 20, 14);

    // Aztec geometric fretwork along left, right, top & bottom golden borders
    g.lineStyle(3, 0xa16207, 0.9);
    // Left border ornaments
    for (let y = 44; y < fh - 50; y += 64) {
      g.strokeRect(18, y, 42, 42);
      g.strokeRect(27, y + 9, 24, 24);
    }
    // Right border ornaments
    for (let y = 44; y < fh - 50; y += 64) {
      g.strokeRect(fw - 60, y, 42, 42);
      g.strokeRect(fw - 51, y + 9, 24, 24);
    }

    // Turquoise Aztec stone accents on left & right pillars matching reference
    const drawTurquoiseStone = (sx, sy, sw, sh) => {
      g.fillStyle(0x0f766e, 1);
      g.fillRoundedRect(sx, sy, sw, sh, 6);
      g.fillStyle(0x2dd4bf, 0.75);
      g.fillRoundedRect(sx + 4, sy + 4, sw - 8, sh * 0.42, 4);
      g.lineStyle(2, 0x134e4a, 1);
      g.strokeRoundedRect(sx, sy, sw, sh, 6);
    };
    drawTurquoiseStone(6, fh * 0.44, 44, 42);
    drawTurquoiseStone(fw - 50, fh * 0.44, 44, 42);

    // Top-left & top-right golden spiral scrolls
    g.lineStyle(4, 0xfef08a, 1);
    g.strokeCircle(34, 26, 13);
    g.strokeCircle(fw - 34, 26, 13);

    // Reel chamber background (3x3 area on left-center: x=68..552, y=34..436)
    g.fillStyle(0x1e1307, 1);
    g.fillRoundedRect(64, 30, 492, 410, 10);

    // Vertical divider bar between 3x3 reel grid and multiplier column (x=564..592)
    g.fillGradientStyle(0xfef08a, 0xeab308, 0x92400e, 0x78350f, 1);
    g.fillRect(562, 32, 30, 406);
    drawTurquoiseStone(566, 86, 22, 48);
    drawTurquoiseStone(566, 336, 22, 48);

    // Right multiplier column backing (x=598..756, y=30..440)
    g.fillGradientStyle(0x78350f, 0x451a03, 0x290f02, 0x1c0a01, 1);
    g.fillRoundedRect(598, 30, 158, 410, 10);
    g.lineStyle(3, 0xfacc15, 0.85);
    g.strokeRoundedRect(598, 30, 158, 410, 10);

    g.generateTexture('aztec-frame', fw, fh);
    g.destroy();
  }

  static createTitleBanner(scene) {
    const bw = 430;
    const bh = 74;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Outer gold trim
    g.fillStyle(0x000000, 0.55);
    g.fillRoundedRect(6, 8, bw - 6, bh - 6, 22);

    g.fillGradientStyle(0xfef08a, 0xf59e0b, 0xb45309, 0x78350f, 1);
    g.fillRoundedRect(0, 0, bw, bh, 20);

    // Vibrant purple/magenta inner banner matching reference "AZTEC GEMS"
    g.fillGradientStyle(0x9333ea, 0xc026d3, 0x6b21a8, 0x4c1d95, 1);
    g.fillRoundedRect(8, 8, bw - 16, bh - 16, 15);

    g.lineStyle(2.5, 0xfde047, 0.9);
    g.strokeRoundedRect(8, 8, bw - 16, bh - 16, 15);

    g.generateTexture('aztec-banner', bw, bh);
    g.destroy();
  }

  static createSymbolTextures(scene) {
    // Each cell tile is 154 x 128 with carved golden Aztec stone tile + central gem/crystal
    const tw = 154;
    const th = 128;

    const drawTileBase = (g, lightGold, midGold, darkGold) => {
      g.fillGradientStyle(lightGold, midGold, darkGold, 0x5c3608, 1);
      g.fillRoundedRect(2, 2, tw - 4, th - 4, 8);

      // Inner bevel
      g.lineStyle(2, 0xfef08a, 0.65);
      g.strokeRoundedRect(6, 6, tw - 12, th - 12, 6);

      // Subtle Aztec labyrinth engraving lines on the golden tile
      g.lineStyle(2, 0x78350f, 0.45);
      g.strokeRect(14, 14, tw - 28, th - 28);
      g.strokeRect(24, 24, tw - 48, th - 48);
    };

    // 1. RED SQUARE GEM (Permata Kotak Merah)
    {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      drawTileBase(g, 0xfde047, 0xd97706, 0x78350f);

      // Gold bezel around square gem
      g.fillStyle(0x451a03, 0.75);
      g.fillRoundedRect(38, 25, 78, 78, 10);

      // Outer crimson gem body
      g.fillGradientStyle(0xff4d6d, 0xe11d48, 0x9f1239, 0x640d24, 1);
      g.fillRoundedRect(42, 29, 70, 70, 8);

      // Inner faceted ruby core
      g.fillGradientStyle(0xff8fa3, 0xf43f5e, 0xbe123c, 0x881337, 1);
      g.fillRoundedRect(54, 41, 46, 46, 5);

      // Facet lines & specular highlight
      g.lineStyle(2, 0xffccd5, 0.7);
      g.lineBetween(42, 29, 54, 41);
      g.lineBetween(112, 29, 100, 41);
      g.lineBetween(42, 99, 54, 87);
      g.lineBetween(112, 99, 100, 87);

      g.fillStyle(0xffffff, 0.55);
      g.fillRoundedRect(47, 34, 22, 8, 4);

      g.generateTexture('sym-red-square', tw, th);
      g.destroy();
    }

    // 2. PURPLE OCTAGONAL CRYSTAL (Kristal Ungu)
    {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      drawTileBase(g, 0xfef9c3, 0xfacc15, 0x92400e);

      // Bright white/gold framed crystal chamber matching reference
      g.fillStyle(0xfffbeb, 0.92);
      g.fillRoundedRect(26, 13, 102, 102, 10);
      g.lineStyle(3, 0xca8a04, 1);
      g.strokeRoundedRect(26, 13, 102, 102, 10);

      // Octagon crystal points
      const cx = tw / 2;
      const cy = th / 2;
      const r = 42;
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI / 4) * i + Math.PI / 8;
        pts.push({ x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r });
      }

      g.fillGradientStyle(0xe879f9, 0xc026d3, 0x7e22ce, 0x4c1d95, 1);
      g.fillPoints(pts, true);

      // Inner crystal crown
      const innerPts = pts.map((p) => ({
        x: cx + (p.x - cx) * 0.55,
        y: cy + (p.y - cy) * 0.55
      }));
      g.fillGradientStyle(0xf5d0fe, 0xd946ef, 0x9333ea, 0x581c87, 1);
      g.fillPoints(innerPts, true);

      g.lineStyle(1.8, 0xfaf5ff, 0.75);
      for (let i = 0; i < 8; i++) {
        g.lineBetween(pts[i].x, pts[i].y, innerPts[i].x, innerPts[i].y);
      }

      // Glossy highlight
      g.fillStyle(0xffffff, 0.65);
      g.fillEllipse(cx - 10, cy - 16, 22, 10);

      g.generateTexture('sym-purple-gem', tw, th);
      g.destroy();
    }

    // 3. GOLD TRIANGLE GEM (Segitiga Emas)
    {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      drawTileBase(g, 0xfef08a, 0xeab308, 0x854d0e);

      const cx = tw / 2;
      const topY = 23;
      const baseY = 104;
      const halfW = 44;

      // Outer golden triangle
      g.fillGradientStyle(0xfef9c3, 0xfacc15, 0xca8a04, 0x854d0e, 1);
      g.fillTriangle(cx, topY, cx - halfW, baseY, cx + halfW, baseY);
      g.lineStyle(3, 0x713f12, 1);
      g.strokeTriangle(cx, topY, cx - halfW, baseY, cx + halfW, baseY);

      // Glowing inner triangle core
      g.fillGradientStyle(0xffffff, 0xfef08a, 0xfacc15, 0xeab308, 1);
      g.fillTriangle(cx, topY + 15, cx - halfW + 14, baseY - 9, cx + halfW - 14, baseY - 9);

      // Specular gleam on left facet
      g.fillStyle(0xffffff, 0.65);
      g.fillTriangle(cx - 2, topY + 18, cx - 22, baseY - 12, cx - 4, baseY - 12);

      g.generateTexture('sym-gold-triangle', tw, th);
      g.destroy();
    }
  }

  static createMultiplierTextures(scene) {
    // Circular Aztec sun-medallion multiplier badges (diameter 112px)
    const size = 116;
    const cx = size / 2;
    const cy = size / 2;

    const palette = {
      2: { outer: 0x65a30d, inner: 0xa3e635, rim: 0xd97706 },
      3: { outer: 0x0d9488, inner: 0x2dd4bf, rim: 0xd97706 },
      5: { outer: 0x0284c7, inner: 0x38bdf8, rim: 0xd97706 },
      8: { outer: 0x7c3aed, inner: 0xc084fc, rim: 0xeab308 },
      10: { outer: 0xdb2777, inner: 0xf472b6, rim: 0xfacc15 },
      15: { outer: 0xea580c, inner: 0xfbbf24, rim: 0xfef08a }
    };

    Object.entries(palette).forEach(([val, col]) => {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });

      // Gold toothed sun ring
      g.fillStyle(col.rim, 1);
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        g.fillCircle(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48, 8.5);
      }

      g.fillGradientStyle(0xfef08a, 0xeab308, 0x92400e, 0x78350f, 1);
      g.fillCircle(cx, cy, 46);

      // Colored inner medallion
      g.fillGradientStyle(col.inner, col.outer, 0x0f172a, 0x1e293b, 1);
      g.fillCircle(cx, cy, 37);

      g.lineStyle(2.5, 0xfef08a, 0.85);
      g.strokeCircle(cx, cy, 37);

      // Gloss highlight
      g.fillStyle(0xffffff, 0.35);
      g.fillEllipse(cx, cy - 16, 40, 14);

      g.generateTexture(`mult-badge-${val}`, size, size);
      g.destroy();
    });
  }

  static createParticleTexture(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture('spark-dot', 16, 16);
    g.destroy();
  }
}
