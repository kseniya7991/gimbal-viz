import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const fragmentShader = `
  precision mediump float;

  uniform vec3 color1;
  uniform vec3 color2;
  uniform vec2 smooth_;
  uniform vec2 scale;
  uniform vec2 offset;
  uniform float aspect;
  uniform bool aspectCorrection;
  uniform float grainScale;
  uniform float grainTime;
  uniform float noiseAlpha;

  varying vec2 vUv;

  float random(vec2 p) {
    return fract(sin(dot(p + grainTime, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 q = vUv - 0.5;
    if (aspectCorrection) q.x *= aspect;
    q /= scale;
    q -= offset;

    float dst = smoothstep(smooth_.x, smooth_.y, length(q));
    vec3 color = mix(color1, color2, dst);

    if (noiseAlpha > 0.0 && grainScale > 0.0) {
      float g = random(vUv / grainScale);
      vec3 noiseColor = mix(
        2.0 * color * vec3(g),
        1.0 - 2.0 * (1.0 - color) * (1.0 - vec3(g)),
        step(0.5, color)
      );
      color = mix(color, noiseColor, noiseAlpha);
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const createVignetteBackground = (opt = {}) => {
    const geometry = opt.geometry ?? new THREE.PlaneGeometry(2, 2);

    const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            color1: { value: new THREE.Color(opt.colors?.[0] ?? "#ffffff") },
            color2: { value: new THREE.Color(opt.colors?.[1] ?? "#9eadb6") },
            smooth_: { value: new THREE.Vector2(...(opt.smooth ?? [0.0, 1.0])) },
            scale: {
                value: new THREE.Vector2(
                    ...(Array.isArray(opt.scale) ? opt.scale : [opt.scale ?? 1, opt.scale ?? 1]),
                ),
            },
            offset: { value: new THREE.Vector2(...(opt.offset ?? [0, 0])) },
            aspect: { value: opt.aspect ?? 1 },
            aspectCorrection: { value: opt.aspectCorrection ?? false },
            grainScale: { value: opt.grainScale ?? 0.005 },
            grainTime: { value: opt.grainTime ?? 0 },
            noiseAlpha: { value: opt.noiseAlpha ?? 0.15 },
        },
        depthTest: false,
        depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = -1;
    mesh.frustumCulled = false;

    mesh.style = (newOpt = {}) => {
        const u = material.uniforms;
        if (newOpt.colors) {
            u.color1.value.set(newOpt.colors[0]);
            u.color2.value.set(newOpt.colors[1]);
        }
        if (newOpt.smooth) u.smooth_.value.set(...newOpt.smooth);
        if (newOpt.scale)
            u.scale.value.set(
                ...(Array.isArray(newOpt.scale) ? newOpt.scale : [newOpt.scale, newOpt.scale]),
            );
        if (newOpt.offset) u.offset.value.set(...newOpt.offset);
        if (newOpt.aspect !== undefined) u.aspect.value = newOpt.aspect;
        if (newOpt.aspectCorrection !== undefined)
            u.aspectCorrection.value = newOpt.aspectCorrection;
        if (newOpt.grainScale !== undefined) u.grainScale.value = newOpt.grainScale;
        if (newOpt.grainTime !== undefined) u.grainTime.value = newOpt.grainTime;
        if (newOpt.noiseAlpha !== undefined) u.noiseAlpha.value = newOpt.noiseAlpha;
    };

    return mesh;
};
