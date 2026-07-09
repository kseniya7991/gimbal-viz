import { defineConfig } from "vite";

export default defineConfig({
    root: "src/",
    publicDir: "../static/",
    server: {
        host: true,
        open: true,
        forwardConsole: false,
    },
    build: {
        outDir: "../dist",
        emptyOutDir: true,
    },
});
