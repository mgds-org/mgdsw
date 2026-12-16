import { fetchVersionCached } from "../api/client";
import { FOOTER_LINKS, FOOTER_MISSION, TEXTS } from "../content/texts";
import { externalLink, h } from "./dom";

export function createFooter(): HTMLElement {
    const versionNode = h("span", { class: "site-footer__version" });

    const columns = FOOTER_LINKS.map((group) =>
        h("div", { class: "site-footer__column" }, [
            h("h2", { class: "site-footer__heading" }, [group.title]),
            h("ul", { class: "site-footer__list" }, group.links.map((link) =>
                h("li", {}, [
                    externalLink(link.label, link.href, "site-footer__link"),
                ]),
            )),
        ]),
    );

    const mission = h("div", { class: "site-footer__column site-footer__mission" }, [
        h("h2", { class: "site-footer__heading" }, [FOOTER_MISSION.title]),
        h("p", { class: "site-footer__mission-text" }, [FOOTER_MISSION.text]),
    ]);

    const footer = h("footer", { class: "site-footer" }, [
        h("div", { class: "container" }, [
            h("div", { class: "site-footer__columns" }, [mission, ...columns]),
            h("div", { class: "site-footer__inner" }, [
                h("span", { class: "site-footer__name" }, ["MGDS"]),
                versionNode,
            ]),
        ]),
    ]);

    fetchVersionCached()
        .then((version) => {
            if (version) {
                versionNode.textContent = `${TEXTS.versionLabel}: ${version}`;
            }
        })
        .catch(() => {
            versionNode.remove();
        });

    return footer;
}
