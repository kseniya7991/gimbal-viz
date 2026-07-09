import * as THREE from "three";
import { BufferGeometryUtils } from "three/examples/jsm/Addons.js";

const RING_THICKNESS = 0.05;

const createRingGeometry = (radius) => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, radius + RING_THICKNESS, 0, Math.PI * 2, false);

    const holePath = new THREE.Path();
    holePath.absarc(0, 0, radius - RING_THICKNESS, 0, Math.PI * 2, true);
    shape.holes.push(holePath);

    const geometryParams = {
        depth: RING_THICKNESS * 2,
        curveSegments: 256,
        bevelEnabled: true,
        bevelSegments: 12,
        bevelThickness: 0.015,
        bevelSize: 0.015,
    };

    let geometry = new THREE.ExtrudeGeometry(shape, geometryParams);
    geometry.translate(0, 0, -RING_THICKNESS);

    return geometry;
};

const createCylGeometry = (height) => {
    const cylRadius = RING_THICKNESS - 0.015;

    const cylShape = new THREE.Shape();
    cylShape.absarc(0, 0, cylRadius, 0, Math.PI * 2, false);

    const cylGeometryParams = {
        depth: height,
        curveSegments: 36,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelThickness: 0.008,
        bevelSize: 0.008,
    };

    const cylinderGeometry = new THREE.ExtrudeGeometry(cylShape, cylGeometryParams);
    cylinderGeometry.translate(0, 0, -height / 2);
    cylinderGeometry.rotateX(Math.PI / 2);

    return cylinderGeometry;
};

export const createGimbleRing = (color, radius) => {
    const group = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
        color,
        metalness: 1,
        roughness: 0.35,
        flatShading: false,
    });

    // Ring
    const ringMesh = new THREE.Mesh(createRingGeometry(radius), material);
    group.add(ringMesh);

    // Cylinder
    const cylHeight = 0.075;
    const cylGeometry = createCylGeometry(cylHeight);

    const angles = [Math.PI / -2, Math.PI / 2];
    const upVector = new THREE.Vector3(0, 1, 0);
    const outerRadius = radius + RING_THICKNESS;

    angles.forEach((angle) => {
        const cylinder = new THREE.Mesh(cylGeometry, material);
        const normal = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
        cylinder.position
            .copy(normal)
            .multiplyScalar(outerRadius)
            .addScaledVector(normal, cylHeight / 2);
        cylinder.quaternion.setFromUnitVectors(upVector, normal);
        group.add(cylinder);
    });

    return { group, innerRadius: radius - RING_THICKNESS * 2 - cylHeight };
};
