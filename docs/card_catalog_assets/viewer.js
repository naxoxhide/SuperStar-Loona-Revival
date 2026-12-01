(function () {
    "use strict";

    const BASE_FILES_PATH = "../app/src/files/";
    const DATA = window.AUDIT_DATA;

    const els = {
        statsRibbon: document.getElementById("statsRibbon"),
        groupSelect: document.getElementById("groupSelect"),
        typeSelect: document.getElementById("typeSelect"),
        cardTypeSelect: document.getElementById("cardTypeSelect"),
        viewModeSelect: document.getElementById("viewModeSelect"),
        searchInput: document.getElementById("searchInput"),
        resetBtn: document.getElementById("resetBtn"),
        filterForm: document.getElementById("filterForm"),
        resultsSummary: document.getElementById("resultsSummary"),
        catalog: document.getElementById("catalog"),
        cardTemplate: document.getElementById("cardTileTemplate"),
        themeToggleBtn: document.getElementById("themeToggleBtn"),
        themeToggleLabel: document.getElementById("themeToggleLabel"),
        themeToggleIcon: document.getElementById("themeToggleIcon"),
        auroraToggleBtn: document.getElementById("auroraToggleBtn"),
        auroraToggleLabel: document.getElementById("auroraToggleLabel"),
        previewDialog: document.getElementById("previewDialog"),
        previewCloseBtn: document.getElementById("previewCloseBtn"),
        previewDialogTitle: document.getElementById("previewDialogTitle"),
        previewDialogMeta: document.getElementById("previewDialogMeta"),
        previewDialogImg: document.getElementById("previewDialogImg"),
        previewDialogPath: document.getElementById("previewDialogPath")
    };

    const VALID_TYPES = new Set(["ALL", "LE", "NORMAL"]);
    const VALID_CARD_TYPES = new Set(["ALL", "0", "1"]);
    const VALID_VIEWS = new Set(["ALL", "EQUIPPED_ONLY", "EMPTY_ONLY", "LARGE_ONLY"]);

    const NUMBER_FMT = new Intl.NumberFormat("es-CL");
    let ACTUAL_TOTALS = null;

    function fmt(n) {
        return NUMBER_FMT.format(Number(n) || 0);
    }

    function computeActualTotals() {
        let totalThemes = 0;
        let normalThemes = 0;
        let limitedThemes = 0;
        let totalCards = 0;
        let normalCards = 0;
        let prismCards = 0;
        let equippedReady = 0;
        let emptyReady = 0;

        Object.keys(DATA.groups).forEach(function (gid) {
            DATA.groups[gid].themes.forEach(function (t) {
                totalThemes++;
                if (t.isLimited) limitedThemes++;
                else normalThemes++;
                t.cards.forEach(function (c) {
                    totalCards++;
                    if (c.type === 1) prismCards++;
                    else normalCards++;
                    if (c.equipped && c.equipped.large && c.equipped.large.exists) equippedReady++;
                    if (c.unequipped && c.unequipped.large && c.unequipped.large.exists) emptyReady++;
                });
            });
        });

        return {
            totalThemes: totalThemes,
            normalThemes: normalThemes,
            limitedThemes: limitedThemes,
            totalCards: totalCards,
            normalCards: normalCards,
            prismCards: prismCards,
            equippedReady: equippedReady,
            emptyReady: emptyReady
        };
    }

    function createSvgIcon(kind) {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 16 16");
        svg.setAttribute("width", "14");
        svg.setAttribute("height", "14");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.5");
        svg.setAttribute("aria-hidden", "true");

        const path = document.createElementNS(ns, "path");
        if (kind === "ok") {
            path.setAttribute("d", "M3.2 8.4l3.1 3.1 6.5-6.8");
        } else if (kind === "warn") {
            path.setAttribute("d", "M8 2.4L14 13H2L8 2.4ZM8 6.4v3.2M8 11.4v.2");
        } else if (kind === "err") {
            path.setAttribute("d", "M4 4l8 8M12 4l-8 8");
        } else if (kind === "le") {
            path.setAttribute("d", "M8 2.2l1.6 3.7 3.9.4-3 2.6.9 3.9L8 10.7 4.6 12.8l.9-3.9-3-2.6 3.9-.4L8 2.2Z");
        } else if (kind === "prism") {
            path.setAttribute("d", "M8 2L13.5 8 8 14 2.5 8 8 2Z");
        }
        svg.appendChild(path);
        return svg;
    }

    /* Authentic 8-phase lunar cycle (New -> Waxing Crescent -> First Quarter -> Waxing Gibbous -> Full -> Waning Gibbous -> Last Quarter -> Waning Crescent) */
    function createMoonPhaseRow(activeIndex) {
        const ns = "http://www.w3.org/2000/svg";
        const wrap = document.createElement("div");
        wrap.className = "moon-row";
        wrap.setAttribute("aria-hidden", "true");

        const litPaths = [
            null,
            "M8 2 A6 6 0 0 1 8 14 A3.2 6 0 0 0 8 2 Z",
            "M8 2 A6 6 0 0 1 8 14 L8 2 Z",
            "M8 2 A6 6 0 0 1 8 14 A3.2 6 0 0 1 8 2 Z",
            "M8 2 A6 6 0 1 0 8 14 A6 6 0 1 0 8 2 Z",
            "M8 2 A6 6 0 0 0 8 14 A3.2 6 0 0 0 8 2 Z",
            "M8 2 A6 6 0 0 0 8 14 L8 2 Z",
            "M8 2 A6 6 0 0 0 8 14 A3.2 6 0 0 1 8 2 Z"
        ];
        const highlight = activeIndex % litPaths.length;

        litPaths.forEach(function (d, idx) {
            const svg = document.createElementNS(ns, "svg");
            const size = idx === highlight ? "18" : "13";
            svg.setAttribute("viewBox", "0 0 16 16");
            svg.setAttribute("width", size);
            svg.setAttribute("height", size);
            svg.style.opacity = idx === highlight ? "1" : "0.45";

            const ring = document.createElementNS(ns, "circle");
            ring.setAttribute("cx", "8");
            ring.setAttribute("cy", "8");
            ring.setAttribute("r", "6");
            ring.setAttribute("fill", "none");
            ring.setAttribute("stroke", "currentColor");
            ring.setAttribute("stroke-width", idx === highlight ? "1.4" : "1.1");
            svg.appendChild(ring);

            if (d) {
                const fillPath = document.createElementNS(ns, "path");
                fillPath.setAttribute("d", d);
                fillPath.setAttribute("fill", "currentColor");
                svg.appendChild(fillPath);
            }
            wrap.appendChild(svg);
        });
        return wrap;
    }

    function getEffectiveTheme() {
        const explicit = document.documentElement.dataset.theme;
        if (explicit === "day" || explicit === "night") return explicit;
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day";
    }

    function syncThemeButton() {
        const current = getEffectiveTheme();
        const nextIsNight = current === "day";
        els.themeToggleLabel.textContent = nextIsNight ? "Cielo nocturno" : "Cielo de día";
        els.themeToggleIcon.innerHTML = nextIsNight
            ? '<path d="M13.8 4.2a6.5 6.5 0 1 0 2 11.6 5.4 5.4 0 1 1-2-11.6Z"/>'
            : '<circle cx="10" cy="10" r="3.6"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/>';
    }

    function syncAuroraButton() {
        const paused = document.documentElement.dataset.aurora === "paused";
        els.auroraToggleLabel.textContent = paused ? "Activar aurora" : "Pausar aurora";
    }

    function renderStats() {
        const t = ACTUAL_TOTALS;
        const frag = document.createDocumentFragment();
        const items = [
            {
                label: "Temas",
                value: fmt(t.totalThemes),
                detail: fmt(t.normalThemes) + " normales · " + fmt(t.limitedThemes) + " LE",
                cls: ""
            },
            {
                label: "Cartas",
                value: fmt(t.totalCards),
                detail: fmt(t.normalCards) + " normales · " + fmt(t.prismCards) + " Prismas",
                cls: ""
            },
            {
                label: "Equipadas",
                value: fmt(t.equippedReady),
                detail: "wadceg",
                cls: "stat-item--equipped"
            },
            {
                label: "No equipadas",
                value: fmt(t.emptyReady),
                detail: "sdhgauwehdnu",
                cls: "stat-item--empty"
            }
        ];

        items.forEach(function (item, idx) {
            if (idx > 0) {
                const sep = document.createElement("span");
                sep.className = "diamond-sep";
                sep.setAttribute("aria-hidden", "true");
                sep.textContent = "◇";
                frag.appendChild(sep);
            }
            const div = document.createElement("div");
            div.className = "stat-item" + (item.cls ? " " + item.cls : "");
            const dt = document.createElement("dt");
            dt.textContent = item.label;
            const dd = document.createElement("dd");
            dd.textContent = item.value + " ";
            const detail = document.createElement("span");
            detail.className = "stat-detail";
            detail.textContent = "(" + item.detail + ")";
            dd.appendChild(detail);
            div.appendChild(dt);
            div.appendChild(dd);
            frag.appendChild(div);
        });

        els.statsRibbon.replaceChildren(frag);
    }

    function populateGroupSelect() {
        const groups = DATA.groups;
        const frag = document.createDocumentFragment();
        Object.keys(groups)
            .sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); })
            .forEach(function (gid) {
                const g = groups[gid];
                const opt = document.createElement("option");
                opt.value = gid;
                opt.textContent = "Grupo " + gid + " · " + g.name + " (" + g.themes.length + ")";
                frag.appendChild(opt);
            });
        els.groupSelect.appendChild(frag);
    }

    function readFiltersFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const g = params.get("group") || "ALL";
        const t = params.get("type") || "ALL";
        const ct = params.get("cardType") || "ALL";
        const v = params.get("view") || "ALL";
        const q = params.get("q") || "";

        els.groupSelect.value = (g === "ALL" || Object.prototype.hasOwnProperty.call(DATA.groups, g)) ? g : "ALL";
        els.typeSelect.value = VALID_TYPES.has(t) ? t : "ALL";
        els.cardTypeSelect.value = VALID_CARD_TYPES.has(ct) ? ct : "ALL";
        els.viewModeSelect.value = VALID_VIEWS.has(v) ? v : "ALL";
        els.searchInput.value = q;
    }

    function writeFiltersToUrl() {
        try {
            const params = new URLSearchParams();
            if (els.groupSelect.value !== "ALL") params.set("group", els.groupSelect.value);
            if (els.typeSelect.value !== "ALL") params.set("type", els.typeSelect.value);
            if (els.cardTypeSelect.value !== "ALL") params.set("cardType", els.cardTypeSelect.value);
            if (els.viewModeSelect.value !== "ALL") params.set("view", els.viewModeSelect.value);
            const q = els.searchInput.value.trim();
            if (q) params.set("q", q);

            const qs = params.toString();
            const nextUrl = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
            window.history.replaceState(null, "", nextUrl);
        } catch (e) {}
    }

    function openPreview(opts) {
        if (!els.previewDialog || typeof els.previewDialog.showModal !== "function") return;
        els.previewDialogTitle.textContent = opts.title;
        els.previewDialogMeta.textContent = opts.meta;
        els.previewDialogImg.src = opts.src;
        els.previewDialogImg.alt = opts.alt;
        els.previewDialogPath.textContent = opts.relPath;
        els.previewDialog.showModal();
    }

    function createArtFigure(opts) {
        const fig = document.createElement("figure");
        fig.className = "art-item";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "art-trigger";
        btn.setAttribute("aria-label", "Ampliar " + opts.alt);
        btn.addEventListener("click", function () {
            openPreview({
                title: opts.dialogTitle,
                meta: opts.dialogMeta,
                src: opts.src,
                alt: opts.alt,
                relPath: opts.relPath
            });
        });

        const img = document.createElement("img");
        img.className = "art-img " + opts.sizeClass;
        img.src = opts.src;
        img.alt = opts.alt;
        img.width = opts.w;
        img.height = opts.h;
        img.decoding = "async";
        if (opts.lazy) img.loading = "lazy";
        btn.appendChild(img);

        const cap = document.createElement("figcaption");
        cap.className = "art-caption";
        cap.textContent = opts.caption;

        fig.appendChild(btn);
        fig.appendChild(cap);
        return fig;
    }

    function buildVariantColumn(opts) {
        const col = document.createElement("div");
        col.className = "variant-col";

        const head = document.createElement("div");
        head.className = "variant-heading " + (opts.kind === "equipped" ? "variant-heading--equipped" : "variant-heading--empty");
        const titleSpan = document.createElement("span");
        titleSpan.textContent = opts.title;
        head.appendChild(titleSpan);

        if (opts.sub) {
            const subSpan = document.createElement("span");
            subSpan.className = "variant-sub";
            subSpan.textContent = opts.sub;
            head.appendChild(subSpan);
        }
        col.appendChild(head);

        const row = document.createElement("div");
        row.className = "art-row";
        opts.figures.forEach(function (f) {
            row.appendChild(createArtFigure(f));
        });
        col.appendChild(row);
        return col;
    }

    function buildCardTile(c, themeName, viewMode, isAboveFold) {
        const node = els.cardTemplate.content.firstElementChild.cloneNode(true);
        const isPrism = c.type === 1;
        if (isPrism) node.classList.add("card-tile--prism");

        node.querySelector(".card-artist").textContent = c.artistName;

        const kindEl = node.querySelector(".card-kind");
        if (isPrism) {
            kindEl.classList.add("card-kind--prism");
            kindEl.appendChild(createSvgIcon("prism"));
        }
        kindEl.appendChild(document.createTextNode(c.typeName + " · #" + c.cardCode));

        const stage = node.querySelector(".card-stage");
        const eqSRel = c.equipped.small.path;
        const eqLRel = c.equipped.large.path;
        const neqSRel = c.unequipped.small.path;
        const neqLRel = c.unequipped.large.path;
        const eqS = BASE_FILES_PATH + eqSRel;
        const eqL = BASE_FILES_PATH + eqLRel;
        const neqS = BASE_FILES_PATH + neqSRel;
        const neqL = BASE_FILES_PATH + neqLRel;
        const lazy = !isAboveFold;
        const baseTitle = c.artistName + " — " + themeName;

        if (viewMode === "ALL") {
            stage.appendChild(buildVariantColumn({
                kind: "equipped",
                title: "Equipada",
                sub: "",
                figures: [
                    { src: eqS, relPath: eqSRel, alt: c.artistName + " equipada S (" + c.cardCode + ")", caption: "S · 85×120", sizeClass: "art-img--s", w: 60, h: 85, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "Equipada S (85×120) · #" + c.cardCode },
                    { src: eqL, relPath: eqLRel, alt: c.artistName + " equipada L (" + c.cardCode + ")", caption: "L · 226×318", sizeClass: "art-img--l", w: 96, h: 135, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "Equipada L (226×318) · #" + c.cardCode }
                ]
            }));
            stage.appendChild(buildVariantColumn({
                kind: "empty",
                title: "No equipada",
                sub: "",
                figures: [
                    { src: neqS, relPath: neqSRel, alt: c.artistName + " vacía S (" + c.unequipped.targetCode + ")", caption: "S · 85×120", sizeClass: "art-img--s", w: 60, h: 85, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "No equipada S (85×120) · slot " + c.unequipped.targetCode },
                    { src: neqL, relPath: neqLRel, alt: c.artistName + " vacía L (" + c.unequipped.targetCode + ")", caption: "L · 226×318", sizeClass: "art-img--l", w: 96, h: 135, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "No equipada L (226×318) · slot " + c.unequipped.targetCode }
                ]
            }));
        } else if (viewMode === "EQUIPPED_ONLY") {
            stage.classList.add("card-stage--single");
            stage.appendChild(buildVariantColumn({
                kind: "equipped",
                title: "Equipada",
                sub: "Miniatura y pedestal",
                figures: [
                    { src: eqS, relPath: eqSRel, alt: c.artistName + " equipada S (" + c.cardCode + ")", caption: "S · 85×120", sizeClass: "art-img--solo-s", w: 85, h: 120, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "Equipada S (85×120) · #" + c.cardCode },
                    { src: eqL, relPath: eqLRel, alt: c.artistName + " equipada L (" + c.cardCode + ")", caption: "L · 226×318", sizeClass: "art-img--solo-l", w: 118, h: 166, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "Equipada L (226×318) · #" + c.cardCode }
                ]
            }));
        } else if (viewMode === "EMPTY_ONLY") {
            stage.classList.add("card-stage--single");
            stage.appendChild(buildVariantColumn({
                kind: "empty",
                title: "No equipada",
                sub: "Slot " + c.unequipped.targetCode,
                figures: [
                    { src: neqS, relPath: neqSRel, alt: c.artistName + " vacía S (" + c.unequipped.targetCode + ")", caption: "S · 85×120", sizeClass: "art-img--solo-s", w: 85, h: 120, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "No equipada S (85×120) · slot " + c.unequipped.targetCode },
                    { src: neqL, relPath: neqLRel, alt: c.artistName + " vacía L (" + c.unequipped.targetCode + ")", caption: "L · 226×318", sizeClass: "art-img--solo-l", w: 118, h: 166, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "No equipada L (226×318) · slot " + c.unequipped.targetCode }
                ]
            }));
        } else if (viewMode === "LARGE_ONLY") {
            stage.appendChild(buildVariantColumn({
                kind: "equipped",
                title: "Equipada L",
                sub: "226×318",
                figures: [
                    { src: eqL, relPath: eqLRel, alt: c.artistName + " equipada L (" + c.cardCode + ")", caption: "#" + c.cardCode, sizeClass: "art-img--solo-l", w: 118, h: 166, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "Equipada L (226×318) · #" + c.cardCode }
                ]
            }));
            stage.appendChild(buildVariantColumn({
                kind: "empty",
                title: "No equipada L",
                sub: "226×318",
                figures: [
                    { src: neqL, relPath: neqLRel, alt: c.artistName + " vacía L (" + c.unequipped.targetCode + ")", caption: "Slot " + c.unequipped.targetCode, sizeClass: "art-img--solo-l", w: 118, h: 166, lazy: lazy, dialogTitle: baseTitle, dialogMeta: "No equipada L (226×318) · slot " + c.unequipped.targetCode }
                ]
            }));
        }

        node.querySelector(".card-codes").textContent = "Artista " + c.artistCode + " · Empty " + c.unequipped.targetCode;

        const statusEl = node.querySelector(".card-status");
        if (!c.equipped.large.exists || !c.equipped.small.exists) {
            statusEl.classList.add("card-status--err");
            statusEl.appendChild(createSvgIcon("err"));
            statusEl.appendChild(document.createTextNode("Asset faltante"));
        } else if (c.equipped.large.isUpscaledFallback) {
            statusEl.classList.add("card-status--warn");
            statusEl.appendChild(createSvgIcon("warn"));
            statusEl.appendChild(document.createTextNode("Fallback Lanczos (226×318)"));
        } else {
            statusEl.classList.add("card-status--ok");
            statusEl.appendChild(createSvgIcon("ok"));
            statusEl.appendChild(document.createTextNode("Assets OK"));
        }

        return node;
    }

    function resetFilters() {
        els.groupSelect.value = "ALL";
        els.typeSelect.value = "ALL";
        els.cardTypeSelect.value = "ALL";
        els.viewModeSelect.value = "ALL";
        els.searchInput.value = "";
        writeFiltersToUrl();
        renderCatalog();
    }

    function renderCatalog() {
        const groupFilter = els.groupSelect.value;
        const typeFilter = els.typeSelect.value;
        const cardTypeFilter = els.cardTypeSelect.value;
        const viewMode = els.viewModeSelect.value;
        const search = els.searchInput.value.toLowerCase().trim();

        const groups = DATA.groups;
        const frag = document.createDocumentFragment();
        let totalThemes = 0;
        let totalCards = 0;
        let groupIndex = 0;

        Object.keys(groups)
            .sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); })
            .forEach(function (gid) {
                if (groupFilter !== "ALL" && groupFilter !== gid) return;

                const g = groups[gid];
                const matchingThemes = [];

                g.themes.forEach(function (t) {
                    if (typeFilter === "LE" && !t.isLimited) return;
                    if (typeFilter === "NORMAL" && t.isLimited) return;

                    const themeMatchesSearch = !search ||
                        t.name.toLowerCase().includes(search) ||
                        t.code.toString().includes(search);

                    const visibleCards = t.cards.filter(function (c) {
                        if (cardTypeFilter !== "ALL" && c.type.toString() !== cardTypeFilter) return false;
                        if (search) {
                            return themeMatchesSearch ||
                                c.artistName.toLowerCase().includes(search) ||
                                c.cardCode.toString().includes(search);
                        }
                        return true;
                    });

                    if (visibleCards.length > 0) {
                        matchingThemes.push({ theme: t, cards: visibleCards });
                    }
                });

                if (matchingThemes.length === 0) return;

                const groupSec = document.createElement("section");
                groupSec.className = "group-band";
                groupSec.setAttribute("aria-labelledby", "group-heading-" + gid);

                const groupHead = document.createElement("div");
                groupHead.className = "group-head";

                const identity = document.createElement("div");
                identity.className = "group-identity";

                if (g.emblem_path) {
                    const embWrap = document.createElement("div");
                    embWrap.className = "group-emblem-wrap";
                    const embImg = document.createElement("img");
                    embImg.className = "group-emblem";
                    embImg.src = BASE_FILES_PATH + g.emblem_path;
                    embImg.alt = "Emblema de " + g.name;
                    embImg.width = 34;
                    embImg.height = 34;
                    embImg.decoding = "async";
                    if (groupIndex > 0) embImg.loading = "lazy";
                    embImg.addEventListener("error", function () { embWrap.remove(); });
                    embWrap.appendChild(embImg);
                    identity.appendChild(embWrap);
                }

                const titleWrap = document.createElement("div");
                const h2 = document.createElement("h2");
                h2.className = "group-title";
                h2.id = "group-heading-" + gid;
                h2.textContent = "Grupo " + gid + " · " + g.name;
                const gMeta = document.createElement("p");
                gMeta.className = "group-meta";
                gMeta.textContent = g.equipableSlot + " slots equipables · " + matchingThemes.length + (matchingThemes.length === 1 ? " tema visible" : " temas visibles");
                titleWrap.appendChild(h2);
                titleWrap.appendChild(gMeta);
                identity.appendChild(titleWrap);

                groupHead.appendChild(identity);
                groupHead.appendChild(createMoonPhaseRow(groupIndex));
                groupSec.appendChild(groupHead);

                matchingThemes.forEach(function (entry) {
                    const t = entry.theme;
                    const visibleCards = entry.cards;
                    const isAboveFold = totalThemes < 2;
                    totalThemes++;
                    totalCards += visibleCards.length;

                    const themeSec = document.createElement("section");
                    themeSec.className = isAboveFold ? "theme-band" : "theme-band theme-band--deferred";
                    themeSec.setAttribute("aria-labelledby", "theme-heading-" + t.code);

                    const themeHead = document.createElement("div");
                    themeHead.className = "theme-head";

                    const titleGroup = document.createElement("div");
                    titleGroup.className = "theme-title-group";

                    const logoPath = t.logoLargePath || t.logoSmallPath;
                    if (logoPath) {
                        const logoWrap = document.createElement("span");
                        logoWrap.className = "theme-logo-crest";
                        const logoImg = document.createElement("img");
                        logoImg.className = "theme-logo";
                        logoImg.src = BASE_FILES_PATH + logoPath;
                        logoImg.alt = "";
                        logoImg.decoding = "async";
                        if (!isAboveFold) logoImg.loading = "lazy";
                        logoImg.addEventListener("error", function () { logoWrap.remove(); });
                        logoWrap.appendChild(logoImg);
                        titleGroup.appendChild(logoWrap);
                    }

                    const nameLine = document.createElement("div");
                    nameLine.className = "theme-name-line";

                    const h3 = document.createElement("h3");
                    h3.className = "theme-name";
                    h3.id = "theme-heading-" + t.code;
                    h3.textContent = "Tema " + t.code + " · " + t.name;
                    nameLine.appendChild(h3);

                    const tag = document.createElement("span");
                    tag.className = t.isLimited ? "theme-tag theme-tag--le" : "theme-tag theme-tag--normal";
                    if (t.isLimited) tag.appendChild(createSvgIcon("le"));
                    tag.appendChild(document.createTextNode(t.isLimited ? "Limited Edition" : "Normal"));
                    nameLine.appendChild(tag);
                    titleGroup.appendChild(nameLine);

                    const tMeta = document.createElement("span");
                    tMeta.className = "theme-meta";
                    tMeta.textContent = "ThemeType " + t.themeTypeCode + " · Mark " + (t.cardbookMarkCode || "N/A") + " · " + visibleCards.length + " cartas";

                    themeHead.appendChild(titleGroup);
                    themeHead.appendChild(tMeta);
                    themeSec.appendChild(themeHead);

                    const grid = document.createElement("div");
                    grid.className = (viewMode === "EQUIPPED_ONLY" || viewMode === "EMPTY_ONLY")
                        ? "cards-grid cards-grid--compact"
                        : "cards-grid";

                    visibleCards.forEach(function (c) {
                        grid.appendChild(buildCardTile(c, t.name, viewMode, isAboveFold));
                    });

                    themeSec.appendChild(grid);
                    groupSec.appendChild(themeSec);
                });

                frag.appendChild(groupSec);
                groupIndex++;
            });

        if (totalThemes === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            const h2 = document.createElement("h2");
            h2.textContent = "No hay cartas con estos filtros";
            const p = document.createElement("p");
            p.textContent = "Limpia la búsqueda o selecciona \"Todos los grupos\" para volver a ver el catálogo completo.";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn-reset";
            btn.textContent = "Restablecer filtros";
            btn.addEventListener("click", resetFilters);
            empty.appendChild(h2);
            empty.appendChild(p);
            empty.appendChild(btn);
            els.catalog.replaceChildren(empty);
        } else {
            els.catalog.replaceChildren(frag);
        }

        els.resultsSummary.textContent =
            "Mostrando " + fmt(totalThemes) + " de " + fmt(ACTUAL_TOTALS.totalThemes) +
            " temas · " + fmt(totalCards) + " de " + fmt(ACTUAL_TOTALS.totalCards) + " cartas";
    }

    function init() {
        if (!DATA || !DATA.groups || !DATA.summary) {
            const err = document.createElement("div");
            err.className = "empty-state";
            const h2 = document.createElement("h2");
            h2.textContent = "No se pudieron cargar los datos del catálogo";
            const p = document.createElement("p");
            p.textContent = "Verifica que exista card_catalog_assets/catalog_data.js o regenera el visor con python3 tools/generate_themes_cards_docs_and_viewer.py.";
            err.appendChild(h2);
            err.appendChild(p);
            els.catalog.replaceChildren(err);
            els.resultsSummary.textContent = "Error al cargar datos del catálogo";
            return;
        }

        ACTUAL_TOTALS = computeActualTotals();
        renderStats();
        populateGroupSelect();
        readFiltersFromUrl();
        syncThemeButton();
        syncAuroraButton();

        const onFilterChange = function () {
            writeFiltersToUrl();
            renderCatalog();
        };

        els.groupSelect.addEventListener("change", onFilterChange);
        els.typeSelect.addEventListener("change", onFilterChange);
        els.cardTypeSelect.addEventListener("change", onFilterChange);
        els.viewModeSelect.addEventListener("change", onFilterChange);
        els.filterForm.addEventListener("submit", function (e) { e.preventDefault(); });

        let searchTimer = null;
        els.searchInput.addEventListener("input", function () {
            window.clearTimeout(searchTimer);
            searchTimer = window.setTimeout(onFilterChange, 150);
        });

        els.resetBtn.addEventListener("click", resetFilters);

        els.themeToggleBtn.addEventListener("click", function () {
            const next = getEffectiveTheme() === "day" ? "night" : "day";
            document.documentElement.dataset.theme = next;
            try { localStorage.setItem("sslo-catalog-theme", next); } catch (e) {}
            syncThemeButton();
        });

        els.auroraToggleBtn.addEventListener("click", function () {
            const paused = document.documentElement.dataset.aurora === "paused";
            if (paused) {
                delete document.documentElement.dataset.aurora;
                try { localStorage.removeItem("sslo-catalog-aurora"); } catch (e) {}
            } else {
                document.documentElement.dataset.aurora = "paused";
                try { localStorage.setItem("sslo-catalog-aurora", "paused"); } catch (e) {}
            }
            syncAuroraButton();
        });

        if (els.previewCloseBtn && els.previewDialog) {
            els.previewCloseBtn.addEventListener("click", function () {
                els.previewDialog.close();
            });
            els.previewDialog.addEventListener("click", function (e) {
                if (e.target === els.previewDialog) els.previewDialog.close();
            });
        }

        window.addEventListener("popstate", function () {
            readFiltersFromUrl();
            renderCatalog();
        });

        renderCatalog();
    }

    if (document.readyState === "loading") {
        window.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
