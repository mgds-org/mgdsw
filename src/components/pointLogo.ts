import { h } from "./dom";

export interface ComponentHandle {
    element: HTMLElement;
    destroy: () => void;
}

const TEXT = "MGDS";
const FONT_WEIGHT = 800;
const FONT = `800 %dpx "Inter Variable", "Inter", system-ui, sans-serif`;
const BUCKETS = [0.38, 0.62, 0.82, 1];
const SPRING = 0.055;
const DAMP = 0.9;
const REPEL_RADIUS = 130;
const REPEL_FORCE = 46;
const FLASH_MAX_RATIO = 0.2;
const FLASH_MIN_GAP = 3;
const FLASH_MAX_GAP = 8;
const FLASH_MIN_DURATION = 0.3;
const FLASH_MAX_DURATION = 0.9;

const randomRange = (min: number, max: number): number =>
    min + Math.random() * (max - min);

export function createPointLogo(): ComponentHandle {
    const canvas = h("canvas", {
        class: "point-logo__canvas",
        role: "img",
        "aria-label": "MGDS",
    });
    const element = h("section", { class: "point-logo" }, [canvas]);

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
    let n = 0;
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let hx = new Float32Array(0);
    let hy = new Float32Array(0);
    let sz = new Float32Array(0);
    let bucket = new Uint8Array(0);
    let phase = new Float32Array(0);
    let speed = new Float32Array(0);
    let intro = 0;
    let clock = 0;
    let lastT = 0;
    let ink = "#000000";
    let flashColors = ["#0f8a5f", "#2563eb", "#c98a00"];
    let flashColor = new Uint8Array(0);
    let flashPhase = new Float32Array(0);
    let flashSpeed = new Float32Array(0);
    let flashUntil = new Float32Array(0);
    let nextFlashAt = new Float32Array(0);
    let activeFlashes = 0;
    const pointer = { x: -1e4, y: -1e4, on: false };
    const fine = matchMedia("(pointer: fine)");

    const onPointerMove = (e: PointerEvent): void => {
        if (!fine.matches && e.pointerType === "mouse") return;
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.on = true;
    };
    const onPointerLeave = (): void => {
        pointer.on = false;
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    function readInk(): void {
        const styles = getComputedStyle(document.documentElement);
        ink = styles.getPropertyValue("--fg").trim() || "#000000";
        flashColors = [
            styles.getPropertyValue("--accent-green").trim() || "#0f8a5f",
            styles.getPropertyValue("--accent-blue").trim() || "#2563eb",
            styles.getPropertyValue("--accent-yellow").trim() || "#c98a00",
        ];
    }

    function updateFlashes(): void {
        const maxLit = Math.floor(n * FLASH_MAX_RATIO);
        for (let i = 0; i < n; i++) {
            if (flashUntil[i] && clock >= flashUntil[i]) {
                flashUntil[i] = 0;
                activeFlashes--;
            }
            if (
                !flashUntil[i] &&
                clock >= nextFlashAt[i] &&
                activeFlashes < maxLit
            ) {
                const end = clock + randomRange(FLASH_MIN_DURATION, FLASH_MAX_DURATION);
                flashUntil[i] = end;
                nextFlashAt[i] = end + randomRange(FLASH_MIN_GAP, FLASH_MAX_GAP);
                flashColor[i] = 1 + Math.floor(Math.random() * flashColors.length);
                flashPhase[i] = Math.random() * Math.PI * 2;
                flashSpeed[i] = randomRange(8, 18);
                activeFlashes++;
            }
        }
    }

    readInk();

    function build(): void {
        if (destroyed) return;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        if (!W || !H) return;

        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

        const est = (fs: number): number => {
            const off = document.createElement("canvas");
            const octx = off.getContext("2d");
            if (!octx) return 0;
            octx.font = FONT.replace("%d", String(Math.round(fs)));
            const tracking = fs * 0.04;
            const widths = Array.from(TEXT).map((c) => octx.measureText(c).width);
            return widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, TEXT.length - 1);
        };

        let fontSize = H * 0.68;
        let textW = est(fontSize);
        const maxW = Math.min(W * 0.78, 920);
        if (textW > maxW) {
            fontSize = fontSize * maxW / textW;
            textW = est(fontSize);
        }
        fontSize = Math.min(fontSize, H * 0.78);

        const gap = Math.max(2.8, fontSize / 48);

        const off = document.createElement("canvas");
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) return;
        const font = FONT.replace("%d", String(Math.round(fontSize)));
        octx.font = font;

        const chars = Array.from(TEXT);
        const tracking = fontSize * 0.04;
        const widths = chars.map((c) => octx.measureText(c).width);
        textW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);

        const tw = Math.max(1, Math.ceil(textW)) + 8;
        const th = Math.ceil(fontSize * 1.3);

        off.width = tw;
        off.height = th;
        octx.font = font;
        octx.textAlign = "left";
        octx.textBaseline = "middle";
        octx.fillStyle = "#fff";

        let cx = (tw - textW) / 2;
        chars.forEach((c, i) => {
            octx.fillText(c, cx, th / 2);
            cx += widths[i] + tracking;
        });

        const data = octx.getImageData(0, 0, tw, th).data;
        const ox = (W - tw) / 2;
        const oy = (H - th) / 2;

        const HX: number[] = [];
        const HY: number[] = [];
        const SZ: number[] = [];
        const BK: number[] = [];

        const alphaAt = (x: number, y: number): number =>
            (x < 0 || y < 0 || x >= tw || y >= th)
                ? 0
                : data[((y | 0) * tw + (x | 0)) * 4 + 3];

        const push = (x: number, y: number, size: number, b: number): void => {
            HX.push(x);
            HY.push(y);
            SZ.push(size);
            BK.push(b);
        };

        for (let y = 0; y < th; y += gap) {
            for (let x = 0; x < tw; x += gap) {
                const a = alphaAt(x, y);
                if (a < 90) continue;

                const edge =
                    alphaAt(x - gap, y) < 90 ||
                    alphaAt(x + gap, y) < 90 ||
                    alphaAt(x, y - gap) < 90 ||
                    alphaAt(x, y + gap) < 90;

                const size = gap * (edge ? 0.62 : 0.52);
                const b = edge
                    ? 2 + ((Math.random() * 2) | 0)
                    : ((Math.random() * 3) | 0);
                push(ox + x, oy + y, size, b);
            }
        }

        n = HX.length;
        hx = Float32Array.from(HX);
        hy = Float32Array.from(HY);
        sz = Float32Array.from(SZ);
        bucket = Uint8Array.from(BK);
        px = new Float32Array(n);
        py = new Float32Array(n);
        vx = new Float32Array(n);
        vy = new Float32Array(n);
        phase = new Float32Array(n);
        speed = new Float32Array(n);

        for (let i = 0; i < n; i++) {
            const ang = Math.random() * Math.PI * 2;
            const r = Math.max(W, H) * (0.35 + Math.random() * 0.5);
            px[i] = W / 2 + Math.cos(ang) * r;
            py[i] = H / 2 + Math.sin(ang) * r * 0.6;
            phase[i] = Math.random() * Math.PI * 2;
            speed[i] = 0.5 + Math.random() * 1.8;
        }
        intro = still.matches ? 1 : 0;
        clock = 0;
        lastT = 0;
        flashColor = new Uint8Array(n);
        flashPhase = new Float32Array(n);
        flashSpeed = new Float32Array(n);
        flashUntil = new Float32Array(n);
        nextFlashAt = new Float32Array(n);
        activeFlashes = 0;
        for (let i = 0; i < n; i++) {
            nextFlashAt[i] = randomRange(0.3, 6.5);
        }
        schedule();
    }

    function draw(): void {
        ctx!.clearRect(0, 0, W, H);
        ctx!.fillStyle = ink;

        for (let i = 0; i < n; i++) {
            const twinkle = still.matches
                ? 1
                : 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(clock * speed[i] + phase[i]));
            ctx!.globalAlpha = BUCKETS[bucket[i]] * twinkle;
            const s = sz[i];
            ctx!.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
        }

        if (!still.matches) {
            let currentColor = "";
            for (let i = 0; i < n; i++) {
                if (!flashUntil[i] || clock >= flashUntil[i]) continue;
                if (Math.sin(clock * flashSpeed[i] + flashPhase[i]) <= 0.1) continue;
                const color = flashColors[flashColor[i] - 1];
                if (!color) continue;
                if (color !== currentColor) {
                    ctx!.fillStyle = color;
                    currentColor = color;
                }
                ctx!.globalAlpha = 1;
                const s = sz[i];
                ctx!.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
            }
            if (currentColor) ctx!.fillStyle = ink;
        }

        ctx!.globalAlpha = 1;
    }

    function frame(now: number): void {
        raf = 0;
        if (destroyed) return;

        if (still.matches) {
            intro = 1;
            for (let i = 0; i < n; i++) {
                px[i] = hx[i];
                py[i] = hy[i];
            }
            draw();
            lastT = 0;
            return;
        }

        const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
        lastT = now;
        clock += dt;

        updateFlashes();

        if (intro < 1) {
            intro = Math.min(1, intro + 0.012);
        }
        const ease = 1 - Math.pow(1 - intro, 3);

        for (let i = 0; i < n; i++) {
            let x = px[i];
            let y = py[i];

            if (intro < 1) {
                const f = 0.02 + 0.06 * ease;
                x = px[i] += (hx[i] - x) * f;
                y = py[i] += (hy[i] - y) * f;
            } else {
                if (pointer.on) {
                    const dx = x - pointer.x;
                    const dy = y - pointer.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < REPEL_RADIUS * REPEL_RADIUS && d2 > 0.01) {
                        const d = Math.sqrt(d2);
                        const f = (1 - d / REPEL_RADIUS) * REPEL_FORCE / d;
                        vx[i] += dx * f * 0.02;
                        vy[i] += dy * f * 0.02;
                    }
                }
                vx[i] = (vx[i] + (hx[i] - x) * SPRING) * DAMP;
                vy[i] = (vy[i] + (hy[i] - y) * SPRING) * DAMP;
                x = px[i] += vx[i];
                y = py[i] += vy[i];
            }
        }

        draw();
        schedule();
    }

    function schedule(): void {
        if (!destroyed && !raf) {
            raf = requestAnimationFrame(frame);
        }
    }

    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = (): void => {
        readInk();
        if (!raf) draw();
    };

    if (scheme.addEventListener) {
        scheme.addEventListener("change", onSchemeChange);
    } else if (scheme.addListener) {
        scheme.addListener(onSchemeChange);
    }

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(() => {
            clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(build, 180);
        });
        observer.observe(element);
    }
    const onResize = (): void => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(build, 180);
    };
    window.addEventListener("resize", onResize);

    const fontReady = document.fonts
        ? document.fonts
            .load(`${FONT_WEIGHT} 100px "Inter Variable"`)
            .catch(() => [])
        : Promise.resolve([]);
    fontReady.then(() => {
        if (!destroyed) build();
    });

    return {
        element,
        destroy: () => {
            destroyed = true;
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            clearTimeout(resizeTimer);
            observer?.disconnect();
            window.removeEventListener("resize", onResize);
            canvas.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("pointerdown", onPointerMove);
            canvas.removeEventListener("pointerleave", onPointerLeave);
            if (scheme.removeEventListener) {
                scheme.removeEventListener("change", onSchemeChange);
            } else if (scheme.removeListener) {
                scheme.removeListener(onSchemeChange);
            }
        },
    };
}
