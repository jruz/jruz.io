precision mediump float;

#pragma glslify: snoise = require('glsl-noise/simplex/3d')

uniform float time;
uniform vec2 resolution;
uniform float dpr;
uniform vec3 backgroundColor;
uniform vec3 cloudColor;
uniform float cloudScale;
uniform float cloudDriftSpeed;
uniform float cloudContrast;

float sampleCloudDensity(vec2 position, float driftTime, float scale) {
  float rawDensity = snoise(vec3(position * scale, driftTime));
  float positiveDensity = rawDensity * 0.5 + 0.5;
  float sharpDensity = smoothstep(
    0.5 - cloudContrast,
    0.5 + cloudContrast,
    positiveDensity
  );
  return sharpDensity;
}

void main() {
  vec2 screenPosition = gl_FragCoord.xy / resolution;
  float aspectRatio = resolution.x / resolution.y;
  vec2 squarePosition = vec2(screenPosition.x * aspectRatio, screenPosition.y);

  float driftTime = time * cloudDriftSpeed;

  float density = sampleCloudDensity(squarePosition, driftTime, cloudScale);
  vec3 finalColor = mix(backgroundColor, cloudColor, density);

  gl_FragColor = vec4(finalColor, 1.0);
}
