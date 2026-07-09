import * as THREE from "three";
import { Pane } from "tweakpane";

const AXES = ["x", "y", "z"];
const PRESET_DEGREES = [45, 90, 180];

export const createDebugUI = () => {
    const paneRoot = new Pane();

    const pane = paneRoot.addFolder({
        title: "Parameters",
        expanded: false,
    });

    const paneParams = { "rotate X": 0, "rotate Y": 0, "rotate Z": 0 };
    const rotationTargets = { x: 0, y: 0, z: 0 };
    const rotations = {};

    // Rotation tabs
    AXES.forEach((axis) => {
        const tab = pane.addTab({
            pages: [
                { title: `${axis.toUpperCase()} Parameters` },
                { title: `${axis.toUpperCase()} Presets` },
            ],
        });

        rotations[axis] = tab.pages[0].addBinding(paneParams, `rotate ${axis.toUpperCase()}`, {
            min: 0,
            max: Math.PI * 2,
            step: 0.01,
            format: (v) => `${THREE.MathUtils.radToDeg(v).toFixed(0)}`,
        });

        rotations[axis].on("change", (ev) => {
            rotationTargets[axis] = ev.value;
        });

        PRESET_DEGREES.forEach((degrees) => {
            const btn = tab.pages[1].addButton({ title: `${degrees}°`, label: "rotate" });
            btn.on("click", () => {
                const rad = THREE.MathUtils.degToRad(degrees);
                rotationTargets[axis] = rad;
                paneParams[`rotate ${axis.toUpperCase()}`] = rad;
                rotations[axis].refresh();
            });
        });
    });

    // Euler order
    const orderEuler = pane.addBlade({
        view: "list",
        label: "order",
        options: ["XYZ", "XZY", "YXZ", "YZX", "ZXY", "ZYX"].map((v) => ({ text: v, value: v })),
        value: "XYZ",
    });

    // Axes helper toggle
    const axesHelperSettings = { "axes helper": true };
    const axesHelperBinding = pane.addBinding(axesHelperSettings, "axes helper");

    // Reset
    const resetBtn = pane.addButton({ title: "reset", label: "reset" });

    return {
        pane,
        rotations,
        rotationTargets,
        orderEuler,
        axesHelperBinding,
        resetBtn,
        paneParams,
    };
};
