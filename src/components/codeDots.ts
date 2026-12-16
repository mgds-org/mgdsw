import { h } from "./dom";
import type { CanvasComponentHandle } from "./neuralField";

type TokenColor = "plain" | "keyword" | "function" | "macro" | "string" | "punct";

interface CodeToken {
    text: string;
    color: TokenColor;
}

const CODE_LINES: CodeToken[][] = [
    [
        { text: "fn", color: "keyword" },
        { text: " ", color: "plain" },
        { text: "main", color: "function" },
        { text: "()", color: "punct" },
        { text: " {", color: "punct" },
    ],
    [
        { text: "    println!", color: "macro" },
        { text: "(", color: "punct" },
        { text: "\"MGDS\"", color: "string" },
        { text: ");", color: "punct" },
    ],
    [
        { text: "}", color: "punct" },
    ],
];
const CODE_FONT = '600 %dpx ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

interface Dot {
    x: number;
    y: number;
    size: number;
    delay: number;
    alpha: number;
    color: string;
}

interface CodePalette {
    plain: string;
    keyword: string;
    function: string;
    macro: string;
    string: string;
    punct: string;
}

function readPalette(): CodePalette {
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string): string =>
        styles.getPropertyValue(name).trim() || fallback;
    const ink = read("--fg", "#111111");
    const muted = read("--muted", "#5c5c5a");
    const blue = read("--accent-blue", "#2563eb");
    const green = read("--accent-green", "#0f8a5f");
    return {
        plain: ink,
        keyword: blue,
        function: blue,
        macro: blue,
        string: green,
        punct: muted,
    };
}

export function createCodeDots(label: string): CanvasComponentHandle {
    const canvas = h("canvas", {
        class: "product-canvas",
        role: "img",
        "aria-label": label,
    });
    const element = h("section", { class: "product-visual code-dots" }, [canvas]);

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
        return { element, destroy: () => undefined };
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let destroyed = false;
    let raf = 0;
    let resizeTimer = 0;
    let W = 0;
    let H = 0;
    let dots: Dot[] = [];
    let progress = 0;
    let lastT = 0;
    let observer: ResizeObserver | null = null;
    let palette = readPalette();

    function build(): void {
        if (destroyed) return;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        if (!W || !H) return;

        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

        const off = document.createElement("canvas");
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) return;

        const metricsAt = (fs: number): { maxW: number; lineH: number } => {
            octx.font = CODE_FONT.replace("%d", String(Math.round(fs)));
            const widths = CODE_LINES.map((line) =>
                line.reduce((sum, token) => sum + octx.measureText(token.text).width, 0),
            );
            return { maxW: Math.max(...widths), lineH: fs * 1.35 };
        };

        let fontSize = H * 0.2;
        let metrics = metricsAt(fontSize);
        const maxW = Math.max(120, W * 0.74);
        const maxH = Math.max(80, H * 0.68);
        const scale = Math.min(
            1,
            maxW / Math.max(1, metrics.maxW),
            maxH / Math.max(1, metrics.lineH * CODE_LINES.length),
        );
        fontSize = Math.max(12, fontSize * scale);
        metrics = metricsAt(fontSize);

        const font = CODE_FONT.replace("%d", String(Math.round(fontSize)));
        const tw = Math.ceil(metrics.maxW) + 8;
        const th = Math.ceil(metrics.lineH * CODE_LINES.length) + 8;
        off.width = tw;
        off.height = th;
        octx.font = font;
        octx.textAlign = "left";
        octx.textBaseline = "middle";

        CODE_LINES.forEach((line, index) => {
            let x = 4;
            const y = 4 + metrics.lineH * (index + 0.5);
            for (const token of line) {
                octx.fillStyle = palette[token.color];
                octx.fillText(token.text, x, y);
                x += octx.measureText(token.text).width;
            }
        });

        const data = octx.getImageData(0, 0, tw, th).data;
        const ox = (W - tw) / 2;
        const oy = (H - th) / 2;
        const gap = Math.max(2.2, fontSize / 24);
        const dotSize = Math.max(1.6, gap * 0.52);

        const sampleAt = (x: number, y: number): { r: number; g: number; b: number; a: number } => {
            if (x < 0 || y < 0 || x >= tw || y >= th) return { r: 0, g: 0, b: 0, a: 0 };
            const offset = ((y | 0) * tw + (x | 0)) * 4;
            return { r: data[offset], g: data[offset + 1], b: data[offset + 2], a: data[offset + 3] };
        };

        const next: Dot[] = [];
        for (let y = 0; y < th; y += gap) {
            for (let x = 0; x < tw; x += gap) {
                const sample = sampleAt(x, y);
                if (sample.a < 110) continue;
                next.push({
                    x: ox + x,
                    y: oy + y,
                    size: dotSize,
                    delay: ((x / tw) * 0.35) + (y / th) * 0.15,
                    alpha: 0.55 + (sample.a / 255) * 0.45,
                    color: `rgb(${sample.r}, ${sample.g}, ${sample.b})`,
                });
            }
        }
        dots = next;
        progress = still.matches ? 1 : 0;
        lastT = 0;
        draw();
        schedule();
    }

    function draw(): void {
        ctx!.clearRect(0, 0, W, H);

        for (const dot of dots) {
            const reveal = still.matches
                ? 1
                : Math.max(0, Math.min(1, (progress - dot.delay) / 0.28));
            if (reveal <= 0) continue;
            ctx!.globalAlpha = dot.alpha * reveal;
            ctx!.fillStyle = dot.color;
            const s = dot.size;
            ctx!.fillRect(dot.x - s / 2, dot.y - s / 2, s, s);
        }
        ctx!.globalAlpha = 1;
    }

    function frame(now: number): void {
        raf = 0;
        if (destroyed) return;
        if (still.matches) {
            progress = 1;
            draw();
            return;
        }

        const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
        lastT = now;
        progress = Math.min(1, progress + dt * 0.9);
        draw();
        if (progress < 1) {
            schedule();
        }
    }

    function schedule(): void {
        if (!destroyed && !raf && !still.matches) {
            raf = requestAnimationFrame(frame);
        }
    }

    function onMotionChange(): void {
        if (still.matches) {
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            progress = 1;
            draw();
        } else {
            schedule();
        }
    }

    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = (): void => {
        palette = readPalette();
        build();
    };

    if (scheme.addEventListener) {
        scheme.addEventListener("change", onSchemeChange);
    } else if (scheme.addListener) {
        scheme.addListener(onSchemeChange);
    }
    if (still.addEventListener) {
        still.addEventListener("change", onMotionChange);
    } else if (still.addListener) {
        still.addListener(onMotionChange);
    }

    if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(() => {
            clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(build, 160);
        });
        observer.observe(element);
    }
    const onResize = (): void => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(build, 180);
    };
    window.addEventListener("resize", onResize);

    build();

    return {
        element,
        destroy: () => {
            destroyed = true;
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            clearTimeout(resizeTimer);
            observer?.disconnect();
            window.removeEventListener("resize", onResize);
            if (scheme.removeEventListener) {
                scheme.removeEventListener("change", onSchemeChange);
            } else if (scheme.removeListener) {
                scheme.removeListener(onSchemeChange);
            }
            if (still.removeEventListener) {
                still.removeEventListener("change", onMotionChange);
            } else if (still.removeListener) {
                still.removeListener(onMotionChange);
            }
        },
    };
}
