import {
    fetchHfDatasetsCached,
    fetchHfModelsCached,
    type HuggingFaceItem,
} from "../api/huggingface";
import { createNeuralField } from "../components/neuralField";
import {
    clear,
    externalLink,
    h,
} from "../components/dom";
import {
    createEmptyState,
    createErrorState,
    createLoadingState,
} from "../components/states";
import {
    HUGGING_FACE_ORG_URL,
} from "../config/site";
import { HUGGING_FACE_TEXTS } from "../content/texts";
import type { PageHandle } from "./types";

interface ColumnHandle {
    element: HTMLElement;
    load: () => void;
    destroy: () => void;
}

function visibleTags(item: HuggingFaceItem): string[] {
    const tags: string[] = [];
    if (item.pipelineTag) tags.push(item.pipelineTag);
    for (const tag of item.tags) {
        if (tag === item.pipelineTag) continue;
        if (tag.startsWith("region:") || tag.startsWith("license:") || tag.includes(":")) continue;
        if (!tags.includes(tag)) tags.push(tag);
    }
    return tags.slice(0, 3);
}

function createItemCard(item: HuggingFaceItem): HTMLElement {
    const children: Node[] = [
        h("span", { class: "product-item__name" }, [item.name]),
    ];
    const tags = visibleTags(item);
    if (tags.length > 0) {
        children.push(h("span", { class: "product-item__tags" }, tags.map((tag) =>
            h("span", { class: "tag" }, [tag]),
        )));
    }
    return h("a", {
        class: "product-item",
        href: item.url,
        target: "_blank",
        rel: "noopener noreferrer",
    }, children);
}

function createHfColumn(
    title: string,
    lead: string,
    emptyMessage: string,
    loader: () => Promise<HuggingFaceItem[]>,
): ColumnHandle {
    let active = true;
    const list = h("div", { class: "product-list" });

    const element = h("section", { class: "product-column" }, [
        h("h2", { class: "product-column__title" }, [title]),
        h("p", { class: "product-column__lead" }, [lead]),
        list,
    ]);

    function load(): void {
        clear(list);
        list.append(createLoadingState());

        loader()
            .then((items) => {
                if (!active) return;
                clear(list);
                if (items.length === 0) {
                    list.append(createEmptyState(emptyMessage));
                    return;
                }
                list.append(...items.map(createItemCard));
            })
            .catch((error: unknown) => {
                if (!active) return;
                clear(list);
                list.append(createErrorState(error, load));
            });
    }

    return {
        element,
        load,
        destroy: () => {
            active = false;
        },
    };
}

export function createHuggingFacePage(): PageHandle {
    const neural = createNeuralField(HUGGING_FACE_TEXTS.neuralLabel);

    const models = createHfColumn(
        HUGGING_FACE_TEXTS.modelsTitle,
        HUGGING_FACE_TEXTS.modelsLead,
        HUGGING_FACE_TEXTS.modelsEmpty,
        fetchHfModelsCached,
    );
    const datasets = createHfColumn(
        HUGGING_FACE_TEXTS.datasetsTitle,
        HUGGING_FACE_TEXTS.datasetsLead,
        HUGGING_FACE_TEXTS.datasetsEmpty,
        fetchHfDatasetsCached,
    );

    models.load();
    datasets.load();

    const element = h("div", { class: "page page--product" }, [
        h("h1", { class: "visually-hidden" }, [HUGGING_FACE_TEXTS.title]),
        h("section", { class: "container product-hero" }, [
            h("p", { class: "home-eyebrow" }, [HUGGING_FACE_TEXTS.eyebrow]),
            h("h2", { class: "product-title" }, [HUGGING_FACE_TEXTS.title]),
            h("p", { class: "product-lead" }, [HUGGING_FACE_TEXTS.description]),
            h("div", { class: "home-actions" }, [
                externalLink(
                    HUGGING_FACE_TEXTS.profileAction,
                    HUGGING_FACE_ORG_URL,
                    "button button--secondary",
                ),
            ]),
        ]),
        h("section", { class: "container product-visual-wrap" }, [neural.element]),
        h("section", { class: "container product-columns" }, [
            models.element,
            datasets.element,
        ]),
    ]);

    return {
        element,
        destroy: () => {
            neural.destroy();
            models.destroy();
            datasets.destroy();
        },
    };
}
