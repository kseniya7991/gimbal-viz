import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createGimbleRing } from "./createGimbleRing";

const RING_BASE_RADIUS = 1.5;
const GIMBAL_LOCK_THRESHOLD = 0.1;
const RING_COLORS = { x: 0x9c2424, y: 0x248a4c, z: 0x24529c };
const RING_ROTATIONS = {
    x: (ring) => {
        ring.rotation.y = Math.PI / 2;
    },
    y: (ring) => {
        ring.rotation.x = Math.PI / 2;
    },
    z: (ring) => {
        ring.rotation.z = Math.PI / 2;
    },
};

const createSuzanneMaterial = () =>
    new THREE.MeshStandardMaterial({
        color: 0xa3a3a3,
        metalness: 1,
        roughness: 0.35,
    });

export const createGimbalSystem = (scene) => {
    const gltfLoader = new GLTFLoader();
    const material = createSuzanneMaterial();

    let suzanne = null;

    const groups = {
        x: new THREE.Group(),
        y: new THREE.Group(),
        z: new THREE.Group(),
    };

    // Suzanne
    gltfLoader.load("./suzanne.glb", (gltf) => {
        suzanne = gltf.scene;
        suzanne.traverse((child) => {
            if (child.isMesh) child.material = material;
        });
        suzanne.scale.setScalar(0.75);
        groups.z.add(suzanne);
    });

    const rebuild = (order) => {
        const sequence = order.toLowerCase().split("");

        Object.values(groups).forEach((g) => g.removeFromParent());
        groups.x.clear();
        groups.y.clear();
        groups.z.clear();

        let radius = RING_BASE_RADIUS;

        sequence.forEach((axis) => {
            const { group: ring, innerRadius } = createGimbleRing(RING_COLORS[axis], radius);
            radius = innerRadius;
            RING_ROTATIONS[axis](ring);
            groups[axis].add(ring);
        });

        const innerGroup = groups[sequence[2]];
        if (suzanne) innerGroup.add(suzanne);

        const [first, second, third] = sequence.map((a) => groups[a]);
        scene.add(first);
        first.add(second);
        second.add(third);
    };

    const update = (rotationTargets, delta, easeSpeed) => {
        ["x", "y", "z"].forEach((axis) => {
            groups[axis].rotation[axis] = THREE.MathUtils.damp(
                groups[axis].rotation[axis],
                rotationTargets[axis],
                easeSpeed,
                delta,
            );
        });
    };

    const detectLock = (order, rotationTargets) => {
        const middleAxis = order[1].toLowerCase();
        const angle = rotationTargets[middleAxis];
        return (
            Math.abs(angle - Math.PI / 2) < GIMBAL_LOCK_THRESHOLD ||
            Math.abs(angle - Math.PI * 1.5) < GIMBAL_LOCK_THRESHOLD
        );
    };

    rebuild("XYZ");

    return { rebuild, update, detectLock };
};
