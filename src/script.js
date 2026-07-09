import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { createVignetteBackground } from "./createVignetteBackground";
import { createGimbalSystem } from "./createGimbalSystem";
import { createAxesHelper } from "./createAxesHelper";
import { createDebugUI } from "./debugUI";

// Canvas & sizes
const canvas = document.querySelector("#canvas");
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
};

// Scene
const scene = new THREE.Scene();
const background = createVignetteBackground({
    colors: ["#f8f8f8", "#818181"],
    smooth: [0.1, 1.2],
    noiseAlpha: 0.05,
    grainScale: 0.05,
    aspectCorrection: true,
    aspect: sizes.width / sizes.height,
});
scene.add(background);

// Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 40);
camera.position.set(2, 2, 5);

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.update();

// Light
const spotLight = new THREE.SpotLight(0xffffff, 30);
spotLight.position.set(-2, 2, 2);
scene.add(spotLight);

// Axes helper
const axesHelper = createAxesHelper();
scene.add(axesHelper);

// Gimbal system
const gimbal = createGimbalSystem(scene);

// Gimbal lock overlay
const lockOverlay = document.createElement("div");
lockOverlay.style.cssText = `
    position: fixed; top: 20px; left: 50%;
    transform: translateX(-50%);
    background: rgba(180, 30, 30, 0.85);
    color: white; padding: 8px 20px;
    border-radius: 6px; font-family: monospace;
    font-size: 14px; opacity: 0;
    transition: opacity 0.3s; pointer-events: none;
`;
lockOverlay.textContent = "⚠ GIMBAL LOCK";
document.body.appendChild(lockOverlay);

// Debug UI
const { rotations, rotationTargets, orderEuler, axesHelperBinding, resetBtn, paneParams } =
    createDebugUI();

resetBtn.on("click", () => {
    rotationTargets.x = 0;
    rotationTargets.y = 0;
    rotationTargets.z = 0;

    paneParams["rotate X"] = 0;
    paneParams["rotate Y"] = 0;
    paneParams["rotate Z"] = 0;

    rotations.x.refresh();
    rotations.y.refresh();
    rotations.z.refresh();
});

axesHelperBinding.on("change", (ev) => {
    axesHelper.visible = ev.value;
});

orderEuler.on("change", (ev) => {
    gimbal.rebuild(ev.value);
});

// Resize
window.addEventListener("resize", () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Tick
const clock = new THREE.Clock();
const EASE_SPEED = 8;

const tick = () => {
    const delta = clock.getDelta();

    gimbal.update(rotationTargets, delta, EASE_SPEED);

    const isLocked = gimbal.detectLock(orderEuler.value, rotationTargets);
    lockOverlay.style.opacity = isLocked ? "1" : "0";

    controls.update();
    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};

tick();
