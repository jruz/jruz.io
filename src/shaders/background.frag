precision mediump float;

#pragma glslify: noise = require('glsl-noise/simplex/3d')

uniform float time;
uniform vec2 resolution;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;

  float t = time * 0.1;

  float n1 = noise(vec3(uv * 2.0, t)) * 0.5 + 0.5;
  float n2 = noise(vec3(uv * 4.0 + 100.0, t * 0.7)) * 0.5 + 0.5;
  float n3 = noise(vec3(uv * 8.0 + 200.0, t * 0.5)) * 0.5 + 0.5;

  float n = n1 * 0.6 + n2 * 0.3 + n3 * 0.1;

  float intensity = 0.03 + n * 0.04;

  gl_FragColor = vec4(vec3(intensity), 1.0);
}
