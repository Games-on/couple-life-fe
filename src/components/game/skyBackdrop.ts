import * as Phaser from "phaser";
import { TimeOfDay } from "@/types/game";

export function renderIllustratedSkyBackdrop(
  scene: Phaser.Scene,
  skyLayer: Phaser.GameObjects.Container,
  timeOfDay: TimeOfDay,
  originX: number,
  originY: number
) {
  skyLayer.removeAll(true);

  const w = Math.max(scene.scale.width, 2400) * 1.4;
  const h = Math.max(scene.scale.height, 1600) * 1.4;
  const cx = originX;
  const cy = originY + 140;

  const skyKey = `sky_${timeOfDay}`;
  if (scene.textures.exists(skyKey)) {
    const camZoom = Math.max(0.5, scene.cameras.main?.zoom || 1);
    const viewW = scene.scale.width / camZoom;
    const viewH = scene.scale.height / camZoom;
    const bgImg = scene.add.image(scene.scale.width / 2, scene.scale.height / 2, skyKey);
    const scale = Math.max(viewW / bgImg.width, viewH / bgImg.height) * 1.15;
    bgImg.setScale(scale).setScrollFactor(0).setAlpha(0.95);
    skyLayer.add(bgImg);

    const vignette = scene.add.graphics();
    const tint =
      timeOfDay === "night" ? 0x020617 : timeOfDay === "sunset" ? 0x4c1d95 : 0x0c4a6e;
    vignette.fillStyle(tint, timeOfDay === "night" ? 0.2 : 0.1);
    vignette.fillRect(-w, -h, w * 4, h * 4);
    vignette.setScrollFactor(0);
    skyLayer.add(vignette);
    return;
  }

  const g = scene.add.graphics();

  // 1. 64-Step Silky Multi-Stop Atmospheric Sky Gradient
  const topCol =
    timeOfDay === "day"
      ? Phaser.Display.Color.ValueToColor(0x0369a1)
      : timeOfDay === "sunset"
      ? Phaser.Display.Color.ValueToColor(0x1e1b4b)
      : Phaser.Display.Color.ValueToColor(0x020617);
  const midCol =
    timeOfDay === "day"
      ? Phaser.Display.Color.ValueToColor(0x38bdf8)
      : timeOfDay === "sunset"
      ? Phaser.Display.Color.ValueToColor(0x9d174d)
      : Phaser.Display.Color.ValueToColor(0x0f172a);
  const botCol =
    timeOfDay === "day"
      ? Phaser.Display.Color.ValueToColor(0xe0f2fe)
      : timeOfDay === "sunset"
      ? Phaser.Display.Color.ValueToColor(0xf59e0b)
      : Phaser.Display.Color.ValueToColor(0x312e81);

  const steps = 64;
  const totalH = h * 1.4;
  const bandH = totalH / steps;
  const startY = cy - h * 0.7;

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const colObj =
      t < 0.5
        ? Phaser.Display.Color.Interpolate.ColorWithColor(topCol, midCol, 100, t * 200)
        : Phaser.Display.Color.Interpolate.ColorWithColor(midCol, botCol, 100, (t - 0.5) * 200);
    g.fillStyle(Phaser.Display.Color.GetColor(colObj.r, colObj.g, colObj.b), 1);
    g.fillRect(cx - w, startY + i * bandH, w * 2, bandH + 2);
  }

  // 2. Celestial Bodies, Sunbeams & Aurora Borealis
  if (timeOfDay === "day") {
    const sunX = cx + 380;
    const sunY = cy - 240;
    // Soft sunbeams
    g.fillStyle(0xfef9c3, 0.08);
    g.fillTriangle(sunX, sunY, sunX - 520, cy + 260, sunX - 280, cy + 260);
    g.fillTriangle(sunX, sunY, sunX - 180, cy + 260, sunX + 120, cy + 260);

    g.fillStyle(0xfef08a, 0.22);
    g.fillCircle(sunX, sunY, 96);
    g.fillStyle(0xfef9c3, 0.92);
    g.fillCircle(sunX, sunY, 42);
  } else if (timeOfDay === "sunset") {
    const sunX = cx + 320;
    const sunY = cy - 110;
    // Crepuscular sunset rays
    g.fillStyle(0xfdba74, 0.1);
    g.fillTriangle(sunX, sunY, sunX - 650, cy + 280, sunX - 360, cy + 280);
    g.fillTriangle(sunX, sunY, sunX - 240, cy + 280, sunX + 90, cy + 280);

    g.fillStyle(0xf97316, 0.22);
    g.fillCircle(sunX, sunY, 130);
    g.fillStyle(0xfb923c, 0.45);
    g.fillCircle(sunX, sunY, 82);
    g.fillStyle(0xfde68a, 0.92);
    g.fillCircle(sunX, sunY, 46);
  } else {
    // Night: Crescent Moon + Milky Way Band + Aurora Borealis Ribbons
    const moonX = cx - 360;
    const moonY = cy - 230;
    g.fillStyle(0xe2e8f0, 0.14);
    g.fillCircle(moonX, moonY, 84);
    g.fillStyle(0xf8fafc, 0.95);
    g.fillCircle(moonX, moonY, 34);
    // Crescent cutout shadow
    g.fillStyle(0x090e21, 0.92);
    g.fillCircle(moonX + 13, moonY - 7, 29);

    // Aurora Borealis Curtains (Shimmering teal, violet & rose ribbons)
    const auroraRibbons = [
      { col: 0x2dd4bf, y: cy - 270, amp: 26, alpha: 0.24 },
      { col: 0xa855f7, y: cy - 225, amp: 20, alpha: 0.2 },
      { col: 0xf472b6, y: cy - 185, amp: 16, alpha: 0.14 },
    ];
    auroraRibbons.forEach((r, idx) => {
      const aur = scene.add.graphics();
      aur.fillStyle(r.col, r.alpha);
      aur.beginPath();
      aur.moveTo(cx - 850, r.y);
      for (let x = -850; x <= 850; x += 120) {
        const wy = r.y + Math.sin(x * 0.005 + idx) * r.amp;
        aur.lineTo(cx + x, wy);
      }
      for (let x = 850; x >= -850; x -= 120) {
        const wy = r.y + 68 + Math.cos(x * 0.004 + idx) * r.amp;
        aur.lineTo(cx + x, wy);
      }
      aur.closePath();
      aur.fillPath();
      scene.tweens.add({
        targets: aur,
        y: "+=14",
        alpha: { from: 0.7, to: 1.15 },
        duration: 4200 + idx * 900,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      skyLayer.add(aur);
    });
  }

  skyLayer.add(g);

  // 3. Distant 2-Layer Misty Mountain Silhouettes & Horizon Archipelago
  const horizonY = cy + 250;
  const farMountainCol =
    timeOfDay === "day" ? 0x7dd3fc : timeOfDay === "sunset" ? 0x6b215e : 0x1e1b4b;
  const nearMountainCol =
    timeOfDay === "day" ? 0x38bdf8 : timeOfDay === "sunset" ? 0x4c1d4b : 0x111827;

  const mtFar = scene.add.graphics();
  mtFar.fillStyle(farMountainCol, 0.55);
  mtFar.beginPath();
  mtFar.moveTo(cx - 1000, horizonY + 280);
  const farPeaks = [
    [-950, 20],
    [-720, -95],
    [-490, -30],
    [-260, -125],
    [-30, -45],
    [220, -110],
    [480, -35],
    [740, -105],
    [980, 10],
  ];
  farPeaks.forEach(([px, py]) => mtFar.lineTo(cx + px, horizonY + py));
  mtFar.lineTo(cx + 1000, horizonY + 280);
  mtFar.closePath();
  mtFar.fillPath();

  const mtNear = scene.add.graphics();
  mtNear.fillStyle(nearMountainCol, 0.72);
  mtNear.beginPath();
  mtNear.moveTo(cx - 1000, horizonY + 280);
  const nearPeaks = [
    [-920, 60],
    [-640, -45],
    [-380, 15],
    [-120, -65],
    [150, 10],
    [420, -55],
    [690, 20],
    [960, -30],
  ];
  nearPeaks.forEach(([px, py]) => mtNear.lineTo(cx + px, horizonY + py));
  mtNear.lineTo(cx + 1000, horizonY + 280);
  mtNear.closePath();
  mtNear.fillPath();

  skyLayer.add([mtFar, mtNear]);

  // 4. Twinkling Stars + Shooting Stars (Night) OR Multi-puff Illustrated Clouds + Balloons/Lanterns
  if (timeOfDay === "night") {
    for (let i = 0; i < 75; i++) {
      const sx = cx + Phaser.Math.Between(-850, 850);
      const sy = cy + Phaser.Math.Between(-450, 200);
      const star = scene.add.circle(sx, sy, Phaser.Math.FloatBetween(0.9, 2.3), 0xfef9c3, 0.85);
      scene.tweens.add({
        targets: star,
        alpha: { from: 0.2, to: 1 },
        duration: Phaser.Math.Between(1100, 2800),
        yoyo: true,
        repeat: -1,
      });
      skyLayer.add(star);
    }

    // Periodic Shooting Star
    const shoot = scene.add.rectangle(cx + 380, cy - 320, 48, 2, 0xfef9c3, 0).setRotation(-0.55);
    skyLayer.add(shoot);
    scene.tweens.add({
      targets: shoot,
      x: cx + 110,
      y: cy - 120,
      alpha: { from: 0.9, to: 0 },
      duration: 950,
      repeat: -1,
      repeatDelay: 5500,
    });
  } else {
    // Stylized Shaded Multi-Puff Clouds in 3 Parallax Depth Planes
    const topTint = timeOfDay === "day" ? 0xffffff : 0xfde68a;
    const bellyTint = timeOfDay === "day" ? 0xbae6fd : 0xf472b6;
    const cloudDefs = [
      { x: cx - 580, y: cy - 230, s: 1.35, dur: 21000, a: 0.72 },
      { x: cx + 210, y: cy - 275, s: 1.15, dur: 17000, a: 0.65 },
      { x: cx - 220, y: cy - 295, s: 0.95, dur: 13000, a: 0.8 },
      { x: cx + 520, y: cy - 175, s: 1.05, dur: 11000, a: 0.75 },
      { x: cx - 420, y: cy - 95, s: 0.85, dur: 15000, a: 0.55 },
    ];

    cloudDefs.forEach((c) => {
      const cloud = scene.add.graphics();
      // Shadow belly
      cloud.fillStyle(bellyTint, c.a * 0.55);
      cloud.fillEllipse(c.x, c.y + 10 * c.s, 130 * c.s, 30 * c.s);
      // Lit fluffy puffs
      cloud.fillStyle(topTint, c.a);
      cloud.fillEllipse(c.x, c.y, 118 * c.s, 36 * c.s);
      cloud.fillEllipse(c.x - 36 * c.s, c.y + 5 * c.s, 68 * c.s, 28 * c.s);
      cloud.fillEllipse(c.x + 38 * c.s, c.y + 4 * c.s, 72 * c.s, 28 * c.s);
      cloud.fillEllipse(c.x - 10 * c.s, c.y - 12 * c.s, 58 * c.s, 28 * c.s);

      scene.tweens.add({
        targets: cloud,
        x: "+=90",
        duration: c.dur,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      skyLayer.add(cloud);
    });

    // Distant Hot Air Balloon (Day) OR Floating Sky Lanterns (Sunset)
    if (timeOfDay === "day") {
      const balloon = scene.add.container(cx - 460, cy - 165);
      const bg = scene.add.graphics();
      bg.fillStyle(0xf43f5e, 0.9);
      bg.fillCircle(0, -14, 16);
      bg.fillStyle(0xfbbf24, 0.9);
      bg.fillEllipse(0, -14, 14, 30);
      bg.lineStyle(1, 0x78350f, 0.9);
      bg.lineBetween(-6, 0, -4, 10);
      bg.lineBetween(6, 0, 4, 10);
      bg.fillStyle(0x78350f, 1);
      bg.fillRect(-5, 10, 10, 7);
      balloon.add(bg);

      scene.tweens.add({
        targets: balloon,
        y: "-=18",
        x: "+=35",
        duration: 6500,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      skyLayer.add(balloon);
    } else {
      // Sunset Floating Paper Lanterns
      const lanternOffsets = [
        { x: -420, y: 20, s: 0.9 },
        { x: -340, y: -60, s: 0.7 },
        { x: 430, y: 10, s: 0.85 },
        { x: 490, y: -70, s: 0.65 },
      ];
      lanternOffsets.forEach((lo, idx) => {
        const lan = scene.add.container(cx + lo.x, cy + lo.y);
        const lg = scene.add.graphics();
        lg.fillStyle(0xfbbf24, 0.25);
        lg.fillCircle(0, 0, 14 * lo.s);
        lg.fillStyle(0xf97316, 0.9);
        lg.fillRoundedRect(-5 * lo.s, -7 * lo.s, 10 * lo.s, 14 * lo.s, 2);
        lg.fillStyle(0xfef08a, 1);
        lg.fillCircle(0, 3 * lo.s, 2.5 * lo.s);
        lan.add(lg);

        scene.tweens.add({
          targets: lan,
          y: "-=48",
          alpha: { from: 0.65, to: 1 },
          duration: 4500 + idx * 700,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
        skyLayer.add(lan);
      });
    }

    // Gliding Bird Silhouettes
    const birdG = scene.add.graphics();
    birdG.lineStyle(1.8, timeOfDay === "day" ? 0x0f172a : 0x4c1d4b, 0.55);
    [
      { x: cx - 320, y: cy - 190 },
      { x: cx - 295, y: cy - 178 },
      { x: cx - 340, y: cy - 175 },
    ].forEach((b) => {
      birdG.beginPath();
      birdG.moveTo(b.x - 8, b.y);
      birdG.lineTo(b.x - 2, b.y - 4);
      birdG.lineTo(b.x, b.y);
      birdG.lineTo(b.x + 2, b.y - 4);
      birdG.lineTo(b.x + 8, b.y);
      birdG.strokePath();
    });
    scene.tweens.add({
      targets: birdG,
      x: "+=40",
      y: "-=10",
      duration: 7000,
      yoyo: true,
      repeat: -1,
    });
    skyLayer.add(birdG);
  }
}
