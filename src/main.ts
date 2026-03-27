import type { DefaultContext, Regl } from "regl";
import createRegl from "regl";
import { shader as frag } from "./shaders/background.frag";
import { shader as vert } from "./shaders/background.vert";

const config = {
  backgroundColor: [0.1364, 0.31, 0.4211],
  cloudColor: [0.02, 0.05, 0.06],
  cloudScale: 0.5,
  cloudDriftSpeed: 0.1,
  cloudContrast: 0.2,
};

function getCanvas(): HTMLCanvasElement | null {
  const canvas = document.getElementById("canvas");
  return canvas instanceof HTMLCanvasElement ? canvas : null;
}

function getViewport(): VisualViewport {
  if (!window.visualViewport) {
    throw new Error("VisualViewport is not supported");
  }
  return window.visualViewport;
}

function setupCanvas(
  canvas: HTMLCanvasElement,
  viewport: VisualViewport,
): void {
  canvas.width = viewport.width * window.devicePixelRatio;
  canvas.height = viewport.height * window.devicePixelRatio;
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
      dpr: () => window.devicePixelRatio,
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
  if (!canvas) {
    return;
  }

  const viewport = getViewport();
  setupCanvas(canvas, viewport);

  const regl = createRegl({
    canvas,
    attributes: { antialias: true, alpha: false },
  });

  const drawBackground = createDrawBackground(regl);

  const handleResize = (): void => {
    setupCanvas(canvas, viewport);
    regl.poll();
  };

  window.addEventListener("resize", handleResize);
  viewport.addEventListener("resize", handleResize);

  regl.frame(() => {
    regl.clear({ color: [0, 0, 0, 1] });
    drawBackground();
  });
}

init();
