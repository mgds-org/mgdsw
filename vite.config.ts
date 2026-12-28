import { defineConfig } from "vite";

export default defineConfig({
    server: {
        proxy: {
            "/api/v0": {
                target: "https://maxgds.org",
                changeOrigin: true,
                secure: true,
            },
        },
    },
});
