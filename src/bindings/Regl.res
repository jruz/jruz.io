type t
type frame

type context = {
  time: float,
  viewportWidth: float,
  viewportHeight: float,
}

type contextAttributes = {
  alpha: bool,
  antialias: bool,
  depth: bool,
}

type options = {
  attributes: contextAttributes,
  canvas: Web.canvas,
}

type attributes = {position: array<float>}
type depth = {enable: bool}

type command<'uniforms> = {
  attributes: attributes,
  count: int,
  depth: depth,
  frag: string,
  uniforms: 'uniforms,
  vert: string,
}

type clearOptions = {color: array<float>}

@module("regl") external create: options => t = "default"

external asCompiler: t => command<'uniforms> => unit => unit = "%identity"

let compile = (regl, command) => asCompiler(regl)(command)

@send external frame: (t, unit => unit) => frame = "frame"
@send external cancel: frame => unit = "cancel"
@send external clear: (t, clearOptions) => unit = "clear"
@send external poll: t => unit = "poll"
