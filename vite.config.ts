import { defineConfig } from "vite";

export default defineConfig({
    server: {
        proxy: {
            "/api/v0": {
                target: "https://mgdsc.serbekun.com",
                changeOrigin: true,
                secure: true,
            },
        },
    },
});
