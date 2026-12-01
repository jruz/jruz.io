type window
type document
type element
type canvas
type visualViewport
type mediaQueryList

@val external window: window = "window"
@val external document: document = "document"

@get external devicePixelRatio: window => float = "devicePixelRatio"
@get @return(nullable)
external visualViewport: window => option<visualViewport> = "visualViewport"
@send external matchMedia: (window, string) => mediaQueryList = "matchMedia"
@get external matches: mediaQueryList => bool = "matches"
@send
external onWindowResize: (window, @as("resize") _, unit => unit) => unit = "addEventListener"

@get external viewportWidth: visualViewport => float = "width"
@get external viewportHeight: visualViewport => float = "height"
@send
external onViewportResize: (visualViewport, @as("resize") _, unit => unit) => unit =
  "addEventListener"

@get external hidden: document => bool = "hidden"
@send @return(nullable)
external getElementById: (document, string) => option<element> = "getElementById"
@send
external createCanvas: (document, @as("canvas") _) => canvas = "createElement"
@send
external onVisibilityChange: (document, @as("visibilitychange") _, unit => unit) => unit =
  "addEventListener"

@get external tagName: element => string = "tagName"
external unsafeAsCanvas: element => canvas = "%identity"

@set external setCanvasWidth: (canvas, float) => unit = "width"
@set external setCanvasHeight: (canvas, float) => unit = "height"
@send @return(nullable)
external getContext: (canvas, string) => option<{..}> = "getContext"

let canvasById = (document, id) =>
  document
  ->getElementById(id)
  ->Option.filter(element => element->tagName == "CANVAS")
  ->Option.map(unsafeAsCanvas)
