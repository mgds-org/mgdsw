import { h } from "./dom";

export function createPreviewImage(url: string, className: string): HTMLImageElement {
    const image = h("img", { class: className, alt: "", loading: "lazy", decoding: "async" });
    image.addEventListener("error", () => { image.remove(); });
    image.src = url;
    return image;
}
