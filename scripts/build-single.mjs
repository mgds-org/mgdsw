import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "dist-single");

rmSync(outDir, { recursive: true, force: true });

await build({
    root,
    configFile: resolve(root, "vite.config.ts"),
    base: "./",
    build: {
        outDir,
        emptyOutDir: true,
        cssCodeSplit: false,
        assetsInlineLimit: 10_000_000,
        modulePreload: false,
        rollupOptions: {
            output: {
                inlineDynamicImports: true,
            },
        },
    },
});

let html = readFileSync(resolve(outDir, "index.html"), "utf8");

html = html.replace(
    /<link\s+rel="stylesheet"[^>]*href="(?:\.\/|\/)?assets\/([^"]+)"[^>]*>/g,
    (_match, file) => {
        const css = readFileSync(resolve(outDir, "assets", file), "utf8");
        return `<style>\n${css}\n</style>`;
    },
);

html = html.replace(
    /<script\s+type="module"[^>]*src="(?:\.\/|\/)?assets\/([^"]+)"[^>]*><\/script>/g,
    (_match, file) => {
        const js = readFileSync(resolve(outDir, "assets", file), "utf8")
            .replace(/<\/script/gi, "<\\/script");
        return `<script type="module">\n${js}\n</script>`;
    },
);

writeFileSync(resolve(outDir, "index.html"), html);
rmSync(resolve(outDir, "assets"), { recursive: true, force: true });

console.log("Single-file build written to dist-single/index.html");
