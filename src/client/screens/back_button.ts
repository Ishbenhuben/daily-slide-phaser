import { Assets, Container, Graphics, Rectangle, Sprite } from 'pixi.js';

const backIconUrl = new URL(
  '../assets/back_icon.png?no-inline',
  import.meta.url
).href;

export function createBackButton(onBackToMenu: () => void): Container {
  const buttonSize = 44;
  const button = new Container();
  button.position.set(16, 12);
  button.eventMode = 'static';
  button.cursor = 'pointer';
  button.hitArea = new Rectangle(0, 0, buttonSize, buttonSize);
  button.on('pointertap', onBackToMenu);
  button.addChild(
    new Graphics()
      .roundRect(0, 0, buttonSize, buttonSize, 12)
      .fill(0xffffff)
      .stroke({ color: 0xd1d5db, width: 1 })
  );

  void Assets.load(backIconUrl)
    .then((texture) => {
      if (button.destroyed) {
        return;
      }

      const icon = new Sprite(texture);
      icon.width = buttonSize - 14;
      icon.height = buttonSize - 14;
      icon.position.set(7, 7);
      button.addChild(icon);
    })
    .catch((error: unknown) => {
      console.error('Failed to load back icon:', error);
    });

  return button;
}
