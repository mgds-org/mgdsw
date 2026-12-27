import { h } from "./dom";

export interface CanvasComponentHandle {
    element: HTMLElement;
    destroy: () => void;
}

interface Node {
    x: number;
    y: number;
    layer: number;
    index: number;
}

interface Edge {
    from: Node;
    to: Node;
    phase: number;
}

interface Signal {
    path: Node[];
    cumulative: number[];
    total: number;
    color: string;
    start: number;
}

const LAYERS = [3, 10, 10, 10, 10, 10, 10, 3];
const SIGNAL_INTERVAL = 3;
const SIGNAL_DURATION = 1.4;
const SIGNALS_PER_INPUT = 20;
const SIGNAL_STAGGER = 0.07;

function roundedSquare(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
    radius: number,
): void {
    const half = size / 2;
    const r = Math.min(radius, half);
    const x = cx - half;
    const y = cy - half;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + size - r, y);
    ctx.quadraticCurveTo(x + size, y, x + size, y + r);
    ctx.lineTo(x + size, y + size - r);
    ctx.quadraticCurveTo(x + size, y + size, x + size - r, y + size);
    ctx.lineTo(x + r, y + size);
    ctx.quadraticCurveTo(x, y + size, x, y + size - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

export function createNeuralField(label: string): CanvasComponentHandle {
    const canvas = h("canvas", {
        class: "product-canvas",
        role: "img",
        "aria-label": label,
    });
    const element = h("section", { class: "product-visual neural-field" }, [canvas]);
    const context = canvas.getContext("2d");
    if (!context) return { element, destroy: () => undefined };
    const ctx = context;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    let width = 0;
    let height = 0;
    let nodeSize = 8;
    let layers: Node[][] = [];
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    let signals: Signal[] = [];
    let nextSignalAt = 0;
    let signalColors = ["#c98a00", "#2563eb", "#0f8a5f"];
    let ink = "#111111";
    let surface = "#ffffff";
    let frameId = 0;
    let previousTime = 0;
    let time = 0;
    let destroyed = false;
    let resizeTimer = 0;

    function readPalette(): void {
        const styles = getComputedStyle(document.documentElement);
        ink = styles.getPropertyValue("--fg").trim() || "#111111";
        surface = styles.getPropertyValue("--surface").trim() || "#ffffff";
        signalColors = [
            styles.getPropertyValue("--accent-yellow").trim() || "#c98a00",
            styles.getPropertyValue("--accent-blue").trim() || "#2563eb",
            styles.getPropertyValue("--accent-green").trim() || "#0f8a5f",
        ];
    }

    function spawnSignals(): void {
        if (layers.length < 2) return;
        const input = layers[0];
        for (let i = 0; i < input.length; i++) {
            for (let k = 0; k < SIGNALS_PER_INPUT; k++) {
                const path: Node[] = [input[i]];
                for (let layer = 1; layer < layers.length; layer++) {
                    const candidates = layers[layer];
                    path.push(candidates[Math.floor(Math.random() * candidates.length)]);
                }
                const cumulative: number[] = [0];
                let total = 0;
                for (let j = 1; j < path.length; j++) {
                    const dx = path[j].x - path[j - 1].x;
                    const dy = path[j].y - path[j - 1].y;
                    total += Math.sqrt(dx * dx + dy * dy);
                    cumulative.push(total);
                }
                if (total <= 0) continue;
                signals.push({
                    path,
                    cumulative,
                    total,
                    color: signalColors[(i + k) % signalColors.length],
                    start: time + k * SIGNAL_STAGGER,
                });
            }
        }
    }

    function updateSignals(): void {
        while (time >= nextSignalAt) {
            spawnSignals();
            nextSignalAt += SIGNAL_INTERVAL;
        }
        signals = signals.filter((signal) => time - signal.start <= SIGNAL_DURATION);
    }

    function build(): void {
        if (destroyed) return;
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const paddingX = Math.max(24, width * 0.08);
        const maxCount = Math.max(...LAYERS);
        const spacingY = Math.min(44, (height - 56) / Math.max(1, maxCount - 1));
        nodeSize = Math.max(2.5, Math.min(7, Math.min(spacingY * 0.34, width * 0.008)));
        layers = LAYERS.map((count, layer) => Array.from({ length: count }, (_, index) => ({
            x: paddingX + (width - paddingX * 2) * layer / (LAYERS.length - 1),
            y: height / 2 + (index - (count - 1) / 2) * spacingY,
            layer,
            index,
        })));
        nodes = layers.flat();
        signals = [];
        nextSignalAt = time + 0.5;
        edges = [];
        for (let layer = 0; layer < layers.length - 1; layer++) {
            for (const from of layers[layer]) {
                for (const to of layers[layer + 1]) {
                    edges.push({
                        from,
                        to,
                        phase: (from.index * 0.31 + to.index * 0.19 + layer * 0.23) % 1,
                    });
                }
            }
        }
        draw();
        schedule();
    }

    function draw(): void {
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        for (const { from, to } of edges) {
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
        }
        ctx.stroke();

        const size = nodeSize;
        for (const node of nodes) {
            const pulse = motion.matches ? 0 : (Math.sin(time * 1.5 - node.layer * 0.8 + node.index * 0.5) + 1) / 2;
            ctx.globalAlpha = 0.07 + pulse * 0.07;
            ctx.fillStyle = ink;
            roundedSquare(ctx, node.x, node.y, size * 1.9, size * 0.35);
            ctx.fill();

            ctx.globalAlpha = 1;
            ctx.fillStyle = surface;
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.2;
            roundedSquare(ctx, node.x, node.y, size, size * 0.22);
            ctx.fill();
            ctx.stroke();

            ctx.globalAlpha = 0.55 + pulse * 0.45;
            ctx.fillStyle = ink;
            roundedSquare(ctx, node.x, node.y, size * 0.34, size * 0.1);
            ctx.fill();
        }

        if (!motion.matches) {
            for (const signal of signals) {
                const elapsed = time - signal.start;
                if (elapsed < 0 || elapsed >= SIGNAL_DURATION) continue;
                const distance = signal.total * (elapsed / SIGNAL_DURATION);
                let segment = 1;
                while (
                    segment < signal.cumulative.length - 1 &&
                    signal.cumulative[segment] < distance
                ) {
                    segment++;
                }
                const from = signal.path[segment - 1];
                const to = signal.path[segment];
                const segmentLength = signal.cumulative[segment] - signal.cumulative[segment - 1];
                const local = segmentLength > 0
                    ? (distance - signal.cumulative[segment - 1]) / segmentLength
                    : 1;
                const x = from.x + (to.x - from.x) * local;
                const y = from.y + (to.y - from.y) * local;
                const fade = Math.min(
                    1,
                    elapsed / 0.08,
                    (SIGNAL_DURATION - elapsed) / 0.15,
                );
                ctx.fillStyle = signal.color;
                ctx.globalAlpha = fade;
                ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
            }
        }
        ctx.globalAlpha = 1;
    }

    function frame(now: number): void {
        frameId = 0;
        if (destroyed || motion.matches) return;
        time += previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
        previousTime = now;
        updateSignals();
        draw();
        schedule();
    }

    function schedule(): void {
        if (!destroyed && !motion.matches && !frameId) frameId = requestAnimationFrame(frame);
    }

    function onMotionChange(): void {
        previousTime = 0;
        if (motion.matches) {
            if (frameId) {
                cancelAnimationFrame(frameId);
                frameId = 0;
            }
            signals = [];
        } else {
            nextSignalAt = time + 0.5;
        }
        draw();
        schedule();
    }

    function onSchemeChange(): void {
        readPalette();
        draw();
    }

    function onResize(): void {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(build, 150);
    }

    readPalette();
    motion.addEventListener("change", onMotionChange);
    scheme.addEventListener("change", onSchemeChange);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    observer?.observe(element);
    window.addEventListener("resize", onResize);
    build();

    return {
        element,
        destroy: () => {
            destroyed = true;
            if (frameId) cancelAnimationFrame(frameId);
            clearTimeout(resizeTimer);
            observer?.disconnect();
            window.removeEventListener("resize", onResize);
            motion.removeEventListener("change", onMotionChange);
            scheme.removeEventListener("change", onSchemeChange);
        },
    };
}
