import './style.css';
import { Game } from './engine/Game';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const uiLayer = document.getElementById('ui-layer') as HTMLElement;

if (canvas && uiLayer) {
  new Game(canvas, uiLayer);
}
