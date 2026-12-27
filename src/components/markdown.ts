import { h } from "./dom";

const ESCAPABLE = "\\`*_{}[]()#+-.!>";
const HEADING_RE = /^\s{0,3}(#{1,6})\s+(.*)$/;
const HR_RE = /^\s{0,3}((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/;
const UL_RE = /^\s{0,3}[-*+]\s+(.*)$/;
const OL_RE = /^\s{0,3}\d+[.)]\s+(.*)$/;
const FENCE_RE = /^\s{0,3}(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const QUOTE_RE = /^\s{0,3}>\s?(.*)$/;

export function safeHref(raw: string): string | null {
    const href = raw.trim();
    if (!href) return null;
    if (/[\u0000-\u001f]/.test(href)) return null;
    if (href.startsWith("//")) return null;

    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href);
    if (scheme && !/^(https?|mailto)$/i.test(scheme[1])) return null;
    return href;
}

interface LinkMatch {
    label: string;
    href: string;
    end: number;
}

function parseLinkAt(input: string, start: number): LinkMatch | null {
    let closeLabel = start + 1;
    while (closeLabel < input.length && input[closeLabel] !== "]") {
        closeLabel += input[closeLabel] === "\\" ? 2 : 1;
    }
    if (closeLabel >= input.length || input[closeLabel + 1] !== "(") return null;

    let closeHref = closeLabel + 2;
    let depth = 0;
    while (closeHref < input.length) {
        const char = input[closeHref];
        if (char === "\\") {
            closeHref += 2;
            continue;
        }
        if (char === "(") depth += 1;
        if (char === ")") {
            if (depth === 0) break;
            depth -= 1;
        }
        closeHref += 1;
    }
    if (closeHref >= input.length) return null;

    const rawHref = input.slice(closeLabel + 2, closeHref).trim().split(/\s+/)[0] ?? "";
    const href = rawHref.startsWith("<") && rawHref.endsWith(">")
        ? rawHref.slice(1, -1)
        : rawHref;

    return {
        label: input.slice(start + 1, closeLabel),
        href,
        end: closeHref + 1,
    };
}

function createLink(label: string, href: string): HTMLElement {
    const external = /^https?:\/\//i.test(href);
    const attrs: Record<string, string | undefined> = { href };
    if (external) {
        attrs.target = "_blank";
        attrs.rel = "noopener noreferrer";
    }
    return h("a", attrs, parseInline(label));
}

function parseInline(input: string): Node[] {
    const nodes: Node[] = [];
    let buffer = "";
    let index = 0;

    function flush(): void {
        if (!buffer) return;
        nodes.push(document.createTextNode(buffer));
        buffer = "";
    }

    while (index < input.length) {
        const char = input[index];

        if (char === "\\" && index + 1 < input.length && ESCAPABLE.includes(input[index + 1])) {
            buffer += input[index + 1];
            index += 2;
            continue;
        }

        if (char === "`") {
            let ticks = 0;
            while (input[index + ticks] === "`") ticks += 1;
            const marker = "`".repeat(ticks);
            const close = input.indexOf(marker, index + ticks);
            if (close !== -1) {
                flush();
                const codeText = input.slice(index + ticks, close).replace(/^ | $/g, "");
                nodes.push(h("code", {}, [codeText]));
                index = close + ticks;
                continue;
            }
        }

        if (char === "!" && input[index + 1] === "[") {
            const link = parseLinkAt(input, index + 1);
            if (link) {
                flush();
                nodes.push(...parseInline(link.label));
                index = link.end;
                continue;
            }
        }

        if (char === "[") {
            const link = parseLinkAt(input, index);
            if (link) {
                flush();
                const href = safeHref(link.href);
                if (href) {
                    nodes.push(createLink(link.label, href));
                } else {
                    nodes.push(...parseInline(link.label));
                }
                index = link.end;
                continue;
            }
        }

        if (char === "*" || char === "_") {
            const double = char + char;
            if (input.startsWith(double, index)) {
                const close = input.indexOf(double, index + 2);
                if (close > index + 2) {
                    flush();
                    nodes.push(h("strong", {}, parseInline(input.slice(index + 2, close))));
                    index = close + 2;
                    continue;
                }
            }
            if (char === "_" && index > 0 && /\w/.test(input[index - 1])) {
                buffer += char;
                index += 1;
                continue;
            }
            const close = input.indexOf(char, index + 1);
            if (close > index + 1 && input[index + 1] !== " ") {
                flush();
                nodes.push(h("em", {}, parseInline(input.slice(index + 1, close))));
                index = close + 1;
                continue;
            }
        }

        if (input.startsWith("~~", index)) {
            const close = input.indexOf("~~", index + 2);
            if (close > index + 2) {
                flush();
                nodes.push(h("del", {}, parseInline(input.slice(index + 2, close))));
                index = close + 2;
                continue;
            }
        }

        buffer += char;
        index += 1;
    }

    flush();
    return nodes;
}

function startsBlock(line: string): boolean {
    return FENCE_RE.test(line) ||
        HEADING_RE.test(line) ||
        HR_RE.test(line) ||
        QUOTE_RE.test(line) ||
        UL_RE.test(line) ||
        OL_RE.test(line);
}

const HEADING_TAGS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

export function renderMarkdown(markdown: string): DocumentFragment {
    const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
    const fragment = document.createDocumentFragment();
    let index = 0;

    while (index < lines.length) {
        const line = lines[index];

        if (line.trim() === "") {
            index += 1;
            continue;
        }

        const fence = FENCE_RE.exec(line);
        if (fence) {
            const marker = fence[1];
            const language = fence[2];
            const codeLines: string[] = [];
            index += 1;
            while (index < lines.length) {
                const candidate = lines[index].trim();
                if (candidate.startsWith(marker[0].repeat(marker.length)) && /^(`+|~+)$/.test(candidate)) {
                    index += 1;
                    break;
                }
                codeLines.push(lines[index]);
                index += 1;
            }
            const code = h("code", language ? { class: `language-${language}` } : {}, [
                codeLines.join("\n"),
            ]);
            fragment.append(h("pre", {}, [code]));
            continue;
        }

        const heading = HEADING_RE.exec(line);
        if (heading) {
            const level = heading[1].length;
            const title = heading[2].replace(/\s+#+\s*$/, "").trim();
            const tag = HEADING_TAGS[level - 1];
            fragment.append(h(tag, {}, parseInline(title)));
            index += 1;
            continue;
        }

        if (HR_RE.test(line)) {
            fragment.append(h("hr", {}));
            index += 1;
            continue;
        }

        if (QUOTE_RE.test(line)) {
            const quoted: string[] = [];
            while (index < lines.length) {
                const match = QUOTE_RE.exec(lines[index]);
                if (!match) break;
                quoted.push(match[1]);
                index += 1;
            }
            const blockquote = h("blockquote", {});
            blockquote.append(renderMarkdown(quoted.join("\n")));
            fragment.append(blockquote);
            continue;
        }

        const ordered = OL_RE.test(line);
        if (ordered || UL_RE.test(line)) {
            const itemRe = ordered ? OL_RE : UL_RE;
            const list = h(ordered ? "ol" : "ul", {});
            while (index < lines.length) {
                const match = itemRe.exec(lines[index]);
                if (!match) break;
                let itemText = match[1];
                index += 1;
                while (
                    index < lines.length &&
                    lines[index].trim() !== "" &&
                    !startsBlock(lines[index])
                ) {
                    itemText += ` ${lines[index].trim()}`;
                    index += 1;
                }
                list.append(h("li", {}, parseInline(itemText)));

                let next = index;
                while (next < lines.length && lines[next].trim() === "") next += 1;
                if (next < lines.length && itemRe.test(lines[next])) {
                    index = next;
                } else {
                    break;
                }
            }
            fragment.append(list);
            continue;
        }

        const paragraphLines: string[] = [line.trim()];
        index += 1;
        while (index < lines.length && lines[index].trim() !== "" && !startsBlock(lines[index])) {
            paragraphLines.push(lines[index].trim());
            index += 1;
        }
        const paragraph = h("p", {});
        paragraph.append(...parseInline(paragraphLines.join(" ")));
        fragment.append(paragraph);
    }

    return fragment;
}
