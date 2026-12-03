import Phaser from 'phaser';

/**
 * Optional Phaser 3 animation overlay for celebratory dice/confetti effects.
 * Attach to any container element with mountPhaserOverlay(el).
 */
export class BoardAnimationScene extends Phaser.Scene {
  private diceText?: Phaser.GameObjects.Text;

  constructor() {
    super('BoardAnimationScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    this.diceText = this.add
      .text(this.scale.width / 2, this.scale.height / 2, '🎲', { fontSize: '48px' })
      .setOrigin(0.5)
      .setAlpha(0);
  }

  playDiceRollAnimation(result: number): void {
    if (!this.diceText) return;
    this.diceText.setText(`🎲 ${result}`).setScale(0.4).setAlpha(1);
    this.tweens.add({
      targets: this.diceText,
      scale: 1.35,
      angle: 360,
      duration: 420,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: this.diceText,
          alpha: 0,
          delay: 550,
          duration: 300,
        });
      },
    });
  }
}

export function mountPhaserOverlay(parent: HTMLElement): {
  game: Phaser.Game;
  triggerDice: (n: number) => void;
} {
  const scene = new BoardAnimationScene();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || 300,
    height: parent.clientHeight || 300,
    transparent: true,
    scene: [scene],
  });

  return {
    game,
    triggerDice: (n: number) => scene.playDiceRollAnimation(n),
  };
}
