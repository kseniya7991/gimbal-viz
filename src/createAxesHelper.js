import * as THREE from "three";

const AXES = [
    { dir: new THREE.Vector3(1, 0, 0), color: 0x9c2424 },
    { dir: new THREE.Vector3(0, 1, 0), color: 0x248a4c },
    { dir: new THREE.Vector3(0, 0, 1), color: 0x24529c },
];

export const createAxesHelper = () => {
    const group = new THREE.Group();
    const origin = new THREE.Vector3(0, 0, 0);

    AXES.forEach(({ dir, color }) => {
        group.add(new THREE.ArrowHelper(dir, origin, 3, color, 0.3, 0.15));
    });

    return group;
};
