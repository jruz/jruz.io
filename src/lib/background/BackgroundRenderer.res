@module("../../shaders/background.vert") external vert: string = "shader"
@module("../../shaders/background.frag") external frag: string = "shader"

type uniforms = {
  backgroundColor: array<float>,
  cloudColor: array<float>,
  cloudContrast: float,
  cloudDriftSpeed: float,
  cloudScale: float,
  dpr: unit => float,
  resolution: Regl.context => array<float>,
  time: Regl.context => float,
}

let devicePixelRatio = () => {
  let ratio = Web.window->Web.devicePixelRatio
  if ratio > 1. {
    1.
  } else {
    ratio
  }
}

let uniforms = {
  backgroundColor: [0.1364, 0.31, 0.4211],
  cloudColor: [0.02, 0.05, 0.06],
  cloudContrast: 0.2,
  cloudDriftSpeed: 0.1,
  cloudScale: 0.5,
  dpr: devicePixelRatio,
  resolution: context => [context.viewportWidth, context.viewportHeight],
  time: context => context.time,
}

let fullScreenQuad = [-1., -1., 1., -1., -1., 1., -1., 1., 1., -1., 1., 1.]

let getViewport = () =>
  switch Web.window->Web.visualViewport {
  | Some(viewport) => viewport
  | None => panic("VisualViewport is not supported")
  }

let setupCanvas = (canvas, viewport) => {
  let width = viewport->Web.viewportWidth
  let ratio = devicePixelRatio() *. 0.5
  canvas->Web.setCanvasWidth(width *. ratio)
  canvas->Web.setCanvasHeight(viewport->Web.viewportHeight *. ratio)
}

let startFrames = (regl, draw) =>
  regl->Regl.frame(() => {
    regl->Regl.clear({color: [0., 0., 0., 1.]})
    draw()
  })

let start = canvas => {
  let viewport = getViewport()
  setupCanvas(canvas, viewport)

  let regl = Regl.create({attributes: {alpha: false, antialias: true}, canvas})
  let draw = regl->Regl.compile({
    attributes: {position: fullScreenQuad},
    count: 6,
    frag,
    uniforms,
    vert,
  })

  let handleResize = () => {
    setupCanvas(canvas, viewport)
    regl->Regl.poll
  }
  Web.window->Web.onWindowResize(handleResize)
  viewport->Web.onViewportResize(handleResize)

  let frame = ref(startFrames(regl, draw))
  Web.document->Web.onVisibilityChange(() =>
    if Web.document->Web.hidden {
      frame.contents->Regl.cancel
    } else {
      regl->Regl.poll
      frame := startFrames(regl, draw)
    }
  )
}
