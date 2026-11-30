import * as Phaser from "phaser";
import { PositionSync, ChatMessage } from "@/types/interaction";

export interface SceneCallbacks {
  onLocalMove?: (x: number, y: number, anim: string) => void;
}

export class IsometricScene extends Phaser.Scene {
  private callbacks?: SceneCallbacks;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: { [key: string]: Phaser.Input.Keyboard.Key };

  // Avatars
  private player1!: Phaser.GameObjects.Container;
  private player2!: Phaser.GameObjects.Container;
  private p1Text!: Phaser.GameObjects.Text;
  private p2Text!: Phaser.GameObjects.Text;
  private p1Bubble?: Phaser.GameObjects.Container;
  private p2Bubble?: Phaser.GameObjects.Container;

  // Position & movement
  private p1Pos = { x: 4, y: 5 };
  private p2TargetPos = { x: 6, y: 5 };
  private tileWidth = 64;
  private tileHeight = 32;
  private originX = 400;
  private originY = 180;

  constructor() {
    super({ key: "IsometricScene" });
  }

  init(data: { callbacks?: SceneCallbacks }) {
    this.callbacks = data.callbacks;
  }

  create() {
    // 1. Draw Isometric Floor (8x8 Room)
    this.createFloorGrid(8, 8);

    // 2. Draw House Decor & Furniture
    this.createFurniture();

    // 3. Create Player 1 (Local Player) Container
    this.player1 = this.createCharacterContainer(0x4299e1, "Bạn (Alex)");
    this.updateContainerPosition(this.player1, this.p1Pos.x, this.p1Pos.y);

    // 4. Create Player 2 (Partner) Container
    this.player2 = this.createCharacterContainer(0xff7b90, "Người Ấy (Sam)");
    this.updateContainerPosition(this.player2, this.p2TargetPos.x, this.p2TargetPos.y);

    // 5. Input Setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasdKeys = this.input.keyboard.addKeys("W,A,S,D") as {
        [key: string]: Phaser.Input.Keyboard.Key;
      };
    }

    // 6. Click to move on isometric floor
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      const grid = this.fromIso(pointer.x, pointer.y);
      if (grid.x >= 0 && grid.x < 8 && grid.y >= 0 && grid.y < 8) {
        this.p1Pos = { x: Math.round(grid.x), y: Math.round(grid.y) };
        this.updateContainerPosition(this.player1, this.p1Pos.x, this.p1Pos.y);
        this.callbacks?.onLocalMove?.(this.p1Pos.x, this.p1Pos.y, "walk");
      }
    });
  }

  override update() {
    let moved = false;
    let dx = 0;
    let dy = 0;

    const speed = 0.05;

    if (this.cursors?.left.isDown || this.wasdKeys?.A?.isDown) {
      dx -= speed;
      moved = true;
    }
    if (this.cursors?.right.isDown || this.wasdKeys?.D?.isDown) {
      dx += speed;
      moved = true;
    }
    if (this.cursors?.up.isDown || this.wasdKeys?.W?.isDown) {
      dy -= speed;
      moved = true;
    }
    if (this.cursors?.down.isDown || this.wasdKeys?.S?.isDown) {
      dy += speed;
      moved = true;
    }

    if (moved) {
      const newX = Phaser.Math.Clamp(this.p1Pos.x + dx, 0, 7.5);
      const newY = Phaser.Math.Clamp(this.p1Pos.y + dy, 0, 7.5);
      this.p1Pos = { x: newX, y: newY };
      this.updateContainerPosition(this.player1, this.p1Pos.x, this.p1Pos.y);
      this.callbacks?.onLocalMove?.(newX, newY, "walk");
    }

    // Smoothly interpolate Player 2 towards target position
    if (this.player2) {
      const currentIso = { x: this.player2.x, y: this.player2.y };
      const targetIso = this.toIso(this.p2TargetPos.x, this.p2TargetPos.y);
      this.player2.x = Phaser.Math.Linear(currentIso.x, targetIso.x, 0.1);
      this.player2.y = Phaser.Math.Linear(currentIso.y, targetIso.y, 0.1);
    }
  }

  // External update from WebSocket
  public updatePartnerPosition(data: PositionSync) {
    this.p2TargetPos = { x: data.x, y: data.y };
  }

  public showSpeechBubble(chat: ChatMessage) {
    const isP1 = chat.username.toLowerCase() === "alex";
    const target = isP1 ? this.player1 : this.player2;
    if (!target) return;

    const text = chat.emoji ? `${chat.emoji} ${chat.message}` : chat.message;
    const bubble = this.createBubbleGraphic(text);
    bubble.setPosition(0, -60);

    target.add(bubble);

    // Auto dismiss after 4 seconds
    this.time.delayedCall(4000, () => {
      bubble.destroy();
    });
  }

  private createFloorGrid(cols: number, rows: number) {
    const graphics = this.add.graphics();

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const iso = this.toIso(x, y);
        const isWarmTile = (x + y) % 2 === 0;

        graphics.fillStyle(isWarmTile ? 0x3d3558 : 0x483e66, 1);
        graphics.beginPath();
        graphics.moveTo(iso.x, iso.y);
        graphics.lineTo(iso.x + this.tileWidth / 2, iso.y + this.tileHeight / 2);
        graphics.lineTo(iso.x, iso.y + this.tileHeight);
        graphics.lineTo(iso.x - this.tileWidth / 2, iso.y + this.tileHeight / 2);
        graphics.closePath();
        graphics.fillPath();

        graphics.lineStyle(1, 0x5a4f7c, 0.4);
        graphics.strokePath();
      }
    }
  }

  private createFurniture() {
    // Desk at (2, 2)
    const deskIso = this.toIso(2, 2);
    const desk = this.add.graphics();
    desk.fillStyle(0x8d5b4c, 1);
    desk.fillRoundedRect(deskIso.x - 24, deskIso.y - 10, 48, 24, 4);
    const deskLabel = this.add.text(deskIso.x - 22, deskIso.y - 8, "Bàn học & Note", {
      fontSize: "9px",
      color: "#fbd38d",
    });

    // Bookshelf at (0, 3)
    const shelfIso = this.toIso(0, 3);
    const shelf = this.add.graphics();
    shelf.fillStyle(0x5c4033, 1);
    shelf.fillRect(shelfIso.x - 20, shelfIso.y - 30, 40, 36);
    this.add.text(shelfIso.x - 18, shelfIso.y - 28, "Tủ Sách", {
      fontSize: "9px",
      color: "#e2e8f0",
    });

    // Cozy Rug at (4, 4)
    const rugIso = this.toIso(4, 4);
    const rug = this.add.graphics();
    rug.fillStyle(0xb83280, 0.7);
    rug.fillEllipse(rugIso.x, rugIso.y + 10, 50, 26);
  }

  private createCharacterContainer(color: number, name: string): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);

    // Shadow
    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.3);
    shadow.fillEllipse(0, 8, 24, 12);

    // Body (chibi RPG style circle + head)
    const body = this.add.graphics();
    body.fillStyle(color, 1);
    body.fillCircle(0, -14, 14);

    // Face / Eyes
    const eyes = this.add.graphics();
    eyes.fillStyle(0xffffff, 1);
    eyes.fillCircle(-4, -16, 3);
    eyes.fillCircle(4, -16, 3);
    eyes.fillStyle(0x1a202c, 1);
    eyes.fillCircle(-3, -16, 1.5);
    eyes.fillCircle(5, -16, 1.5);

    // Name tag
    const label = this.add.text(0, 16, name, {
      fontSize: "10px",
      color: "#ffffff",
      backgroundColor: "#1a202caa",
      padding: { x: 4, y: 2 },
    });
    label.setOrigin(0.5);

    container.add([shadow, body, eyes, label]);
    return container;
  }

  private createBubbleGraphic(text: string): Phaser.GameObjects.Container {
    const bubble = this.add.container(0, 0);

    const txt = this.add.text(0, 0, text, {
      fontSize: "11px",
      color: "#1a202c",
      wordWrap: { width: 140 },
    });
    txt.setOrigin(0.5);

    const pad = 8;
    const bg = this.add.graphics();
    bg.fillStyle(0xffffff, 0.95);
    bg.fillRoundedRect(
      -txt.width / 2 - pad,
      -txt.height / 2 - pad,
      txt.width + pad * 2,
      txt.height + pad * 2,
      6
    );

    bubble.add([bg, txt]);
    return bubble;
  }

  private toIso(x: number, y: number) {
    const isoX = this.originX + (x - y) * (this.tileWidth / 2);
    const isoY = this.originY + (x + y) * (this.tileHeight / 2);
    return { x: isoX, y: isoY };
  }

  private fromIso(screenX: number, screenY: number) {
    const adjX = screenX - this.originX;
    const adjY = screenY - this.originY;
    const x = (adjX / (this.tileWidth / 2) + adjY / (this.tileHeight / 2)) / 2;
    const y = (adjY / (this.tileHeight / 2) - adjX / (this.tileWidth / 2)) / 2;
    return { x, y };
  }

  private updateContainerPosition(container: Phaser.GameObjects.Container, gridX: number, gridY: number) {
    const iso = this.toIso(gridX, gridY);
    container.setPosition(iso.x, iso.y);
    container.setDepth(gridX + gridY + 10);
  }
}
