let supportsWebGL = () => {
  let canvas = Web.document->Web.createCanvas
  canvas->Web.getContext("webgl")->Option.isSome ||
    canvas->Web.getContext("experimental-webgl")->Option.isSome
}

let init = async () =>
  switch Web.document->Web.canvasById("canvas") {
  | Some(canvas) if supportsWebGL() =>
    let start = await import(BackgroundRenderer.start)
    start(canvas)
  | _ => ()
  }
