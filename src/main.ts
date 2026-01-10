import type { DefaultContext, Regl } from "regl";
import createRegl from "regl";
import frag from "./shaders/background.frag";
import vert from "./shaders/background.vert";

const config = {
  backgroundColor: [0.05, 0.15, 0.2],
  cloudColor: [0.02, 0.05, 0.06],
  cloudScale: 0.5,
  cloudDriftSpeed: 0.1,
  cloudContrast: 0.2,
};

function getCanvas(): HTMLCanvasElement {
  const canvas = document.getElementById("canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Canvas element not found");
  }
  return canvas;
}

function setupCanvas(canvas: HTMLCanvasElement): void {
  const dpr = window.devicePixelRatio || 1;
  const width = window.visualViewport?.width ?? window.innerWidth;
  const height = window.visualViewport?.height ?? window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
}

function createDrawBackground(regl: Regl): () => void {
  return regl({
    vert,
    frag,
    attributes: {
      position: [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1],
    },
    uniforms: {
      time: (ctx: DefaultContext) => ctx.time,
      resolution: (ctx: DefaultContext) => [
        ctx.viewportWidth,
        ctx.viewportHeight,
      ],
      dpr: () => window.devicePixelRatio || 1,
      backgroundColor: config.backgroundColor,
      cloudColor: config.cloudColor,
      cloudScale: config.cloudScale,
      cloudDriftSpeed: config.cloudDriftSpeed,
      cloudContrast: config.cloudContrast,
    },
    count: 6,
  });
}

function init(): void {
  const canvas = getCanvas();
  setupCanvas(canvas);

  const regl = createRegl({
    canvas,
    attributes: { antialias: true, alpha: false },
  });

  const drawBackground = createDrawBackground(regl);

  const handleResize = (): void => {
    setupCanvas(canvas);
    regl.poll();
  };

  window.addEventListener("resize", handleResize);
  window.visualViewport?.addEventListener("resize", handleResize);

  regl.frame(() => {
    regl.clear({ color: [0, 0, 0, 1] });
    drawBackground();
  });
}

init();
