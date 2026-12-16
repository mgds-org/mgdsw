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

const LAYERS = [3, 5, 6, 5, 3];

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
    let nodes: Node[] = [];
    let edges: Edge[] = [];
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

        const paddingX = Math.max(30, width * 0.12);
        const spacingY = Math.min(48, (height - 70) / 5);
        const layers = LAYERS.map((count, layer) => Array.from({ length: count }, (_, index) => ({
            x: paddingX + (width - paddingX * 2) * layer / (LAYERS.length - 1),
            y: height / 2 + (index - (count - 1) / 2) * spacingY,
            layer,
            index,
        })));
        nodes = layers.flat();
        edges = [];
        for (let layer = 0; layer < layers.length - 1; layer++) {
            for (const from of layers[layer]) {
                for (const to of layers[layer + 1]) {
                    // Keep nearby connections and a few longer paths for depth.
                    if (Math.abs(from.y - to.y) <= spacingY * 1.55 ||
                        (from.index + to.index + layer) % 5 === 0) {
                        edges.push({ from, to, phase: (from.index * 0.31 + to.index * 0.19 + layer * 0.23) % 1 });
                    }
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

        if (!motion.matches) {
            for (const edge of edges) {
                const progress = (time * 0.15 + edge.phase) % 1;
                const fade = Math.sin(progress * Math.PI);
                const x = edge.from.x + (edge.to.x - edge.from.x) * progress;
                const y = edge.from.y + (edge.to.y - edge.from.y) * progress;
                ctx.globalAlpha = fade * 0.65;
                ctx.fillStyle = ink;
                ctx.beginPath();
                ctx.arc(x, y, 1.7, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const radius = Math.max(4, Math.min(7, width * 0.009));
        for (const node of nodes) {
            const pulse = motion.matches ? 0 : (Math.sin(time * 1.5 - node.layer * 0.8 + node.index * 0.5) + 1) / 2;
            ctx.globalAlpha = 0.07 + pulse * 0.07;
            ctx.fillStyle = ink;
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius * 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.fillStyle = surface;
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.globalAlpha = 0.55 + pulse * 0.45;
            ctx.fillStyle = ink;
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius * 0.32, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function frame(now: number): void {
        frameId = 0;
        if (destroyed || motion.matches) return;
        time += previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
        previousTime = now;
        draw();
        schedule();
    }

    function schedule(): void {
        if (!destroyed && !motion.matches && !frameId) frameId = requestAnimationFrame(frame);
    }

    function onMotionChange(): void {
        previousTime = 0;
        if (motion.matches && frameId) {
            cancelAnimationFrame(frameId);
            frameId = 0;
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
