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

let reducedMotion = Web.window->Web.matchMedia("(prefers-reduced-motion: reduce)")

let uniforms = {
  backgroundColor: [0.1364, 0.31, 0.4211],
  cloudColor: [0.02, 0.05, 0.06],
  cloudContrast: 0.2,
  cloudDriftSpeed: 0.1,
  cloudScale: 0.5,
  dpr: devicePixelRatio,
  resolution: context => [context.viewportWidth, context.viewportHeight],
  time: context =>
    if reducedMotion->Web.matches {
      0.
    } else {
      context.time
    },
}

let fullScreenQuad = [-1., -1., 1., -1., -1., 1., -1., 1., 1., -1., 1., 1.]

let getViewport = () =>
  switch Web.window->Web.visualViewport {
  | Some(viewport) => viewport
  | None => panic("VisualViewport is not supported")
  }

let setupCanvas = (canvas, viewport) => {
  let ratio = devicePixelRatio() *. 0.5
  let width = Web.floor(viewport->Web.viewportWidth *. ratio)
  let height = Web.floor(viewport->Web.viewportHeight *. ratio)
  if canvas->Web.canvasWidth != width {
    canvas->Web.setCanvasWidth(width)
  }
  if canvas->Web.canvasHeight != height {
    canvas->Web.setCanvasHeight(height)
  }
}

let startFrames = (regl, draw) =>
  regl->Regl.frame(() => {
    regl->Regl.clear({color: [0., 0., 0., 1.]})
    draw()
  })

let start = canvas => {
  let viewport = getViewport()
  setupCanvas(canvas, viewport)

  let regl = Regl.create({attributes: {alpha: false, antialias: true, depth: false}, canvas})
  let draw = regl->Regl.compile({
    attributes: {position: fullScreenQuad},
    count: 6,
    depth: {enable: false},
    frag,
    uniforms,
    vert,
  })

  let frame = ref(None)
  let renderStill = () => {
    regl->Regl.clear({color: [0., 0., 0., 1.]})
    draw()
  }
  let scheduleStill = () => {
    Web.window
    ->Web.requestAnimationFrame(_ => {
      if reducedMotion->Web.matches && !(Web.document->Web.hidden) {
        regl->Regl.poll
        renderStill()
      }
    })
    ->ignore
  }
  let updateMotion = () => {
    frame.contents->Option.forEach(frame => frame->Regl.cancel)
    frame := None
    if !(Web.document->Web.hidden) {
      setupCanvas(canvas, viewport)
      regl->Regl.poll
      if reducedMotion->Web.matches {
        scheduleStill()
      } else {
        frame := Some(startFrames(regl, draw))
      }
    }
  }
  let handleResize = () => {
    setupCanvas(canvas, viewport)
    regl->Regl.poll
    if reducedMotion->Web.matches && !(Web.document->Web.hidden) {
      scheduleStill()
    }
  }
  Web.window->Web.onWindowResize(handleResize)
  viewport->Web.onViewportResize(handleResize)
  Web.document->Web.onVisibilityChange(updateMotion)
  reducedMotion->Web.onMediaQueryChange(updateMotion)
  updateMotion()
}
