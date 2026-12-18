(function () {
    "use strict";

    const BASE_FILES_PATH = "../app/src/files/";
    const DATA = window.AUDIT_DATA;
    if (!DATA || !DATA.groups) {
        return;
    }

    const GRADE_LABELS = {
        gradeC: "C",
        gradeB: "B",
        gradeA: "A",
        gradeS: "S",
        gradeR: "R"
    };

    const BACKDROPS = [
        "hero-ethereal-1.webp",
        "hero-ethereal-2.webp",
        "hero-ethereal-3.webp",
        "hero-ethereal-4.webp"
    ];

    const MEMBERS = [
        { name: "HeeJin", token: "--member-heejin" },
        { name: "HyunJin", token: "--member-hyunjin" },
        { name: "HaSeul", token: "--member-haseul" },
        { name: "YeoJin", token: "--member-yeojin" },
        { name: "ViVi", token: "--member-vivi" },
        { name: "Kim Lip", token: "--member-kimlip" },
        { name: "JinSoul", token: "--member-jinsoul" },
        { name: "Choerry", token: "--member-choerry" },
        { name: "Yves", token: "--member-yves" },
        { name: "Chuu", token: "--member-chuu" },
        { name: "Go Won", token: "--member-gowon" },
        { name: "Olivia Hye", token: "--member-olivia" }
    ];

    const state = {
        group: "ALL",
        type: "ALL",
        cardType: "ALL",
        grade: "gradeS",
        view: "GALLERY",
        member: "",
        q: "",
        backdropIdx: 0,
        dialogCtx: null
    };

    const els = {
        statsRibbon: document.getElementById("statsRibbon"),
        heroShowcase: document.getElementById("heroShowcase"),
        heroGradeButtons: document.getElementById("heroGradeButtons"),
        jumpChuuBtn: document.getElementById("jumpChuuBtn"),
        jumpLimitedBtn: document.getElementById("jumpLimitedBtn"),
        backdropCycleBtn: document.getElementById("backdropCycleBtn"),
        backdropLabel: document.getElementById("backdropLabel"),
        motionToggleBtn: document.getElementById("motionToggleBtn"),
        motionToggleLabel: document.getElementById("motionToggleLabel"),
        filterForm: document.getElementById("filterForm"),
        groupSelect: document.getElementById("groupSelect"),
        typeSelect: document.getElementById("typeSelect"),
        cardTypeSelect: document.getElementById("cardTypeSelect"),
        gradeSelect: document.getElementById("gradeSelect"),
        viewModeSelect: document.getElementById("viewModeSelect"),
        searchInput: document.getElementById("searchInput"),
        resetBtn: document.getElementById("resetBtn"),
        memberStrip: document.getElementById("memberStrip"),
        resultsSummary: document.getElementById("resultsSummary"),
        catalog: document.getElementById("catalog"),
        previewDialog: document.getElementById("previewDialog"),
        previewCloseBtn: document.getElementById("previewCloseBtn"),
        previewDialogTitle: document.getElementById("previewDialogTitle"),
        previewDialogMeta: document.getElementById("previewDialogMeta"),
        dialogCardStage: document.getElementById("dialogCardStage"),
        previewDialogImg: document.getElementById("previewDialogImg"),
        previewDialogFrame: document.getElementById("previewDialogFrame"),
        previewDialogPrism: document.getElementById("previewDialogPrism"),
        dialogVariantTabs: document.getElementById("dialogVariantTabs"),
        dialogGradeGroup: document.getElementById("dialogGradeGroup"),
        dialogGradeButtons: document.getElementById("dialogGradeButtons"),
        dialogSpecs: document.getElementById("dialogSpecs"),
        previewDialogPath: document.getElementById("previewDialogPath"),
        copyPathBtn: document.getElementById("copyPathBtn")
    };

    function resolveMemberMeta(artistName) {
        const lower = (artistName || "").toLowerCase();
        for (let i = 0; i < MEMBERS.length; i++) {
            if (lower.includes(MEMBERS[i].name.toLowerCase())) {
                return MEMBERS[i];
            }
        }
        return null;
    }

    function getSortedGroups() {
        return Object.values(DATA.groups).sort(function (a, b) {
            return Number(a.code) - Number(b.code);
        });
    }

    function getFramePath(theme, grade, isSmall) {
        const map = isSmall ? theme.themeTypeFrames : (theme.themeTypeFramesLarge || theme.themeTypeFrames);
        if (!map) return "";
        return map[grade] || map.gradeS || "";
    }

    function makeSvgCheck() {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 16 16");
        svg.setAttribute("width", "14");
        svg.setAttribute("height", "14");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.8");
        svg.setAttribute("aria-hidden", "true");
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", "M3.2 8.4l3.1 3.1 6.5-6.8");
        svg.appendChild(path);
        return svg;
    }

    function syncMotionButton() {
        const paused = document.documentElement.dataset.motion === "paused";
        els.motionToggleLabel.textContent = paused ? "Activar brillo" : "Pausar brillo";
    }

    function syncBackdropUI() {
        const current = document.documentElement.dataset.backdrop || BACKDROPS[0];
        const idx = BACKDROPS.indexOf(current);
        state.backdropIdx = idx >= 0 ? idx : 0;
        els.backdropLabel.textContent = "Escena " + (state.backdropIdx + 1) + "/" + BACKDROPS.length;
    }

    function syncGradeControls() {
        els.gradeSelect.value = state.grade;
        const allPills = document.querySelectorAll("#heroGradeButtons .grade-pill");
        for (let i = 0; i < allPills.length; i++) {
            const btn = allPills[i];
            const active = btn.dataset.grade === state.grade;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-pressed", active ? "true" : "false");
        }
    }

    function readUrlState() {
        const params = new URLSearchParams(window.location.search);
        const g = params.get("group");
        if (g && (g === "ALL" || DATA.groups[g])) state.group = g;
        const t = params.get("type");
        if (t === "ALL" || t === "LE" || t === "NORMAL") state.type = t;
        const ct = params.get("cardType");
        if (ct === "ALL" || ct === "0" || ct === "1") state.cardType = ct;
        const gr = params.get("grade");
        if (gr && GRADE_LABELS[gr]) state.grade = gr;
        const vw = params.get("view");
        if (["GALLERY", "RAW_ONLY", "LARGE_ONLY", "ALL", "EMPTY_ONLY"].includes(vw)) state.view = vw;
        const mb = params.get("member");
        if (mb && MEMBERS.some(function (m) { return m.name === mb; })) state.member = mb;
        const q = params.get("q");
        if (q) state.q = q;
    }

    function writeUrlState() {
        const params = new URLSearchParams();
        if (state.group !== "ALL") params.set("group", state.group);
        if (state.type !== "ALL") params.set("type", state.type);
        if (state.cardType !== "ALL") params.set("cardType", state.cardType);
        if (state.grade !== "gradeS") params.set("grade", state.grade);
        if (state.view !== "GALLERY") params.set("view", state.view);
        if (state.member) params.set("member", state.member);
        if (state.q.trim()) params.set("q", state.q.trim());
        const qs = params.toString();
        const nextUrl = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
        try {
            window.history.replaceState(null, "", nextUrl);
        } catch (e) {}
    }

    function renderStatsRibbon() {
        const groups = getSortedGroups();
        const s = DATA.summary;
        const items = [
            { value: String(groups.length), label: "Grupos y eras" },
            { value: String(s.total_themes), label: "Temas registrados" },
            { value: String(s.limited_themes), label: "Limited Edition" },
            { value: s.total_cards.toLocaleString("es-ES"), label: "Cartas auditadas" }
        ];
        const frag = document.createDocumentFragment();
        for (let i = 0; i < items.length; i++) {
            const box = document.createElement("div");
            box.className = "metric-item";
            const dd = document.createElement("dd");
            dd.className = "metric-value";
            dd.textContent = items[i].value;
            const dt = document.createElement("dt");
            dt.className = "metric-label";
            dt.textContent = items[i].label;
            box.appendChild(dd);
            box.appendChild(dt);
            frag.appendChild(box);
        }
        els.statsRibbon.replaceChildren(frag);
    }

    function populateGroupSelect() {
        const groups = getSortedGroups();
        const frag = document.createDocumentFragment();
        const allOpt = document.createElement("option");
        allOpt.value = "ALL";
        allOpt.textContent = "Todos los grupos (" + groups.length + ")";
        frag.appendChild(allOpt);

        for (let i = 0; i < groups.length; i++) {
            const g = groups[i];
            const opt = document.createElement("option");
            opt.value = String(g.code);
            opt.textContent = g.name + " (" + g.themes.length + ")";
            frag.appendChild(opt);
        }
        els.groupSelect.replaceChildren(frag);
        els.groupSelect.value = state.group;
    }

    function renderMemberChips() {
        const frag = document.createDocumentFragment();
        for (let i = 0; i < MEMBERS.length; i++) {
            const m = MEMBERS[i];
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "member-chip" + (state.member === m.name ? " is-active" : "");
            btn.dataset.member = m.name;
            btn.style.setProperty("--member-accent", "var(" + m.token + ")");
            btn.setAttribute("aria-pressed", state.member === m.name ? "true" : "false");

            const swatch = document.createElement("span");
            swatch.className = "member-swatch";
            swatch.setAttribute("aria-hidden", "true");

            const txt = document.createElement("span");
            txt.textContent = m.name;

            btn.appendChild(swatch);
            btn.appendChild(txt);
            frag.appendChild(btn);
        }
        els.memberStrip.replaceChildren(frag);
    }

    function createArtStageElement(opts) {
        const stage = document.createElement("div");
        const isLe = Boolean(opts.showFrame && opts.isLimited);
        stage.className = "card-art-stage" + (isLe ? (opts.isSmall ? " card-art-stage--le-s" : " card-art-stage--le-l") : "");

        const img = document.createElement("img");
        img.className = "card-photo";
        img.src = BASE_FILES_PATH + opts.photoRel;
        img.alt = opts.alt;
        img.width = opts.isSmall ? 85 : 226;
        img.height = opts.isSmall ? 120 : 318;
        img.decoding = "async";
        if (opts.lazy) {
            img.loading = "lazy";
        }
        stage.appendChild(img);

        if (opts.isPrism && !opts.isEmpty) {
            const sheen = document.createElement("div");
            sheen.className = "prism-sheen";
            sheen.setAttribute("aria-hidden", "true");
            stage.appendChild(sheen);
        }

        if (opts.showFrame && opts.frameRel && !opts.isEmpty) {
            const frame = document.createElement("img");
            frame.className = "card-frame";
            frame.src = BASE_FILES_PATH + opts.frameRel;
            frame.alt = "";
            frame.setAttribute("aria-hidden", "true");
            frame.decoding = "async";
            if (opts.lazy) {
                frame.loading = "lazy";
            }
            stage.appendChild(frame);
        }

        return stage;
    }

    function pickHeroFeaturedCards() {
        const picks = [];
        // 1. [+ +] HEAT Limited Edition (theme 1002, Prism HeeJin or first card)
        const g1001 = DATA.groups["1001"];
        if (g1001) {
            const heat = g1001.themes.find(function (t) { return t.isLimited && t.code === 1002; }) ||
                g1001.themes.find(function (t) { return t.isLimited; });
            if (heat && heat.cards.length) {
                const c = heat.cards.find(function (x) { return x.type === 1; }) || heat.cards[0];
                picks.push({ group: g1001, theme: heat, card: c });
            }
        }
        // 2. Chuu updated Prism (22004) in center stage
        const gChuu = DATA.groups["22001"];
        if (gChuu && gChuu.themes.length) {
            const tChuu = gChuu.themes[0];
            const cChuu = tChuu.cards.find(function (x) { return x.cardCode === 22004; }) ||
                tChuu.cards.find(function (x) { return x.type === 1; }) || tChuu.cards[0];
            if (cChuu) {
                picks.push({ group: gChuu, theme: tChuu, card: cChuu });
            }
        }
        // 3. Another ornate LE theme (e.g. [&] or [12:00])
        const gAlt = DATA.groups["5001"] || DATA.groups["4001"] || DATA.groups["2001"];
        if (gAlt) {
            const leTheme = gAlt.themes.find(function (t) { return t.isLimited; }) || gAlt.themes[0];
            if (leTheme && leTheme.cards.length) {
                const c = leTheme.cards.find(function (x) { return x.type === 1; }) || leTheme.cards[0];
                picks.push({ group: gAlt, theme: leTheme, card: c });
            }
        }
        return picks;
    }

    function renderHeroShowcase() {
        const picks = pickHeroFeaturedCards();
        const frag = document.createDocumentFragment();
        for (let i = 0; i < picks.length; i++) {
            const p = picks[i];
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "portal-card-btn";
            btn.setAttribute("aria-label", "Inspeccionar " + p.card.artistName + " del tema " + p.theme.name);

            const stage = createArtStageElement({
                photoRel: p.card.equipped.large.path,
                frameRel: getFramePath(p.theme, state.grade, false),
                isLimited: p.theme.isLimited,
                isPrism: p.card.type === 1,
                isSmall: false,
                isEmpty: false,
                showFrame: true,
                lazy: false,
                alt: p.card.artistName + " " + p.theme.name
            });

            const name = document.createElement("span");
            name.className = "portal-card-name";
            name.textContent = p.theme.name;

            btn.appendChild(stage);
            btn.appendChild(name);
            btn.addEventListener("click", function () {
                openCardDialog(p.group, p.theme, p.card, "framed");
            });
            frag.appendChild(btn);
        }
        els.heroShowcase.replaceChildren(frag);
    }

    function openCardDialog(group, theme, card, initialVariant) {
        state.dialogCtx = {
            group: group,
            theme: theme,
            card: card,
            variant: initialVariant || "framed",
            grade: state.grade
        };
        updateDialogContent();
        if (typeof els.previewDialog.showModal === "function") {
            if (!els.previewDialog.open) {
                els.previewDialog.showModal();
            }
        } else {
            els.previewDialog.setAttribute("open", "");
        }
    }

    function updateDialogContent() {
        const ctx = state.dialogCtx;
        if (!ctx) return;

        const g = ctx.group;
        const t = ctx.theme;
        const c = ctx.card;
        const v = ctx.variant;
        const grade = ctx.grade;

        els.previewDialogTitle.textContent = c.artistName + ": " + t.name;
        els.previewDialogMeta.textContent = g.name + " / " + (t.isLimited ? "Limited Edition" : "Tema normal") + " / " + c.typeName;

        let photoRel = c.equipped.large.path;
        let showFrame = false;
        let isEmpty = false;
        let isLeStage = false;

        if (v === "framed") {
            photoRel = c.equipped.large.path;
            showFrame = true;
            isLeStage = Boolean(t.isLimited);
        } else if (v === "rawL") {
            photoRel = c.equipped.large.path;
        } else if (v === "rawS") {
            photoRel = c.equipped.small.path;
        } else if (v === "emptyL") {
            photoRel = c.unequipped.large.path;
            isEmpty = true;
        }

        els.dialogCardStage.classList.toggle("is-le", isLeStage);
        els.previewDialogImg.src = BASE_FILES_PATH + photoRel;
        els.previewDialogImg.alt = c.artistName + " " + t.name + " (" + v + ")";

        const frameRel = getFramePath(t, grade, false);
        if (showFrame && frameRel) {
            els.previewDialogFrame.src = BASE_FILES_PATH + frameRel;
            els.previewDialogFrame.hidden = false;
        } else {
            els.previewDialogFrame.hidden = true;
            els.previewDialogFrame.removeAttribute("src");
        }

        els.previewDialogPrism.hidden = !(c.type === 1 && !isEmpty);
        els.dialogGradeGroup.hidden = !showFrame;

        // Sync tabs
        const tabs = els.dialogVariantTabs.querySelectorAll(".dialog-tab");
        for (let i = 0; i < tabs.length; i++) {
            const active = tabs[i].dataset.variant === v;
            tabs[i].classList.toggle("is-active", active);
            tabs[i].setAttribute("aria-pressed", active ? "true" : "false");
        }

        // Sync grade pills
        const pills = els.dialogGradeButtons.querySelectorAll(".grade-pill");
        for (let i = 0; i < pills.length; i++) {
            const active = pills[i].dataset.grade === grade;
            pills[i].classList.toggle("is-active", active);
            pills[i].setAttribute("aria-pressed", active ? "true" : "false");
        }

        // Specs list
        const dimArr = v === "rawS" ? c.equipped.small.dimensions : (isEmpty ? c.unequipped.large.dimensions : c.equipped.large.dimensions);
        const dimStr = Array.isArray(dimArr) ? (dimArr[0] + " × " + dimArr[1] + " px") : "Verificada";
        const specs = [
            { label: "Card ID", value: "#" + c.cardCode },
            { label: "ThemeType / Marco", value: t.isLimited ? ("LE #" + t.themeTypeCode + " (Grado " + GRADE_LABELS[grade] + ")") : ("Normal #0 (Grado " + GRADE_LABELS[grade] + ")") },
            { label: "Slot Empty", value: "#" + c.unequipped.targetCode },
            { label: "Resolución", value: dimStr }
        ];
        const specFrag = document.createDocumentFragment();
        for (let i = 0; i < specs.length; i++) {
            const row = document.createElement("div");
            row.className = "dialog-spec-row";
            const dt = document.createElement("dt");
            dt.textContent = specs[i].label;
            const dd = document.createElement("dd");
            dd.textContent = specs[i].value;
            row.appendChild(dt);
            row.appendChild(dd);
            specFrag.appendChild(row);
        }
        els.dialogSpecs.replaceChildren(specFrag);

        els.previewDialogPath.textContent = showFrame && frameRel ? (photoRel + " + " + frameRel) : photoRel;
        els.copyPathBtn.textContent = "Copiar ruta";
    }

    function createCardTile(group, theme, card, lazy) {
        const tile = document.createElement("article");
        tile.className = "card-tile" + (theme.isLimited ? " card-tile--le" : "");

        const memberMeta = resolveMemberMeta(card.artistName);
        if (memberMeta) {
            tile.style.setProperty("--member-accent", "var(" + memberMeta.token + ")");
        }

        const head = document.createElement("header");
        head.className = "card-tile-head";

        const artist = document.createElement("h4");
        artist.className = "card-artist";
        artist.textContent = card.artistName;

        const variantTag = document.createElement("span");
        variantTag.className = "card-variant-tag" + (card.type === 1 ? " card-variant-tag--prism" : "");
        variantTag.textContent = card.type === 1 ? "Prism" : "Normal";

        head.appendChild(artist);
        head.appendChild(variantTag);
        tile.appendChild(head);

        const visualRow = document.createElement("div");
        const isDual = state.view === "LARGE_ONLY" || state.view === "ALL";
        visualRow.className = "card-visual-row" + (isDual ? " card-visual-row--dual" : "");

        const frameL = getFramePath(theme, state.grade, false);
        const frameS = getFramePath(theme, state.grade, true);

        const addSlot = function (slotOpts) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "card-art-btn";
            btn.setAttribute("aria-label", "Abrir detalle de " + card.artistName + " (" + theme.name + ", ID " + card.cardCode + ")");

            const stage = createArtStageElement({
                photoRel: slotOpts.photoRel,
                frameRel: slotOpts.frameRel,
                isLimited: theme.isLimited,
                isPrism: card.type === 1,
                isSmall: Boolean(slotOpts.isSmall),
                isEmpty: Boolean(slotOpts.isEmpty),
                showFrame: Boolean(slotOpts.showFrame),
                lazy: lazy,
                alt: card.artistName + " " + theme.name + " " + slotOpts.altSuffix
            });
            btn.appendChild(stage);

            if (slotOpts.slotLabel) {
                const lbl = document.createElement("span");
                lbl.className = "card-slot-label";
                lbl.textContent = slotOpts.slotLabel;
                btn.appendChild(lbl);
            }

            btn.addEventListener("click", function () {
                openCardDialog(group, theme, card, slotOpts.dialogVariant);
            });
            visualRow.appendChild(btn);
        };

        if (state.view === "GALLERY") {
            addSlot({
                photoRel: card.equipped.large.path,
                frameRel: frameL,
                showFrame: true,
                isSmall: false,
                isEmpty: false,
                altSuffix: "con marco grado " + GRADE_LABELS[state.grade],
                dialogVariant: "framed"
            });
        } else if (state.view === "RAW_ONLY") {
            addSlot({
                photoRel: card.equipped.large.path,
                frameRel: "",
                showFrame: false,
                isSmall: false,
                isEmpty: false,
                altSuffix: "arte sin marco",
                dialogVariant: "rawL"
            });
        } else if (state.view === "EMPTY_ONLY") {
            addSlot({
                photoRel: card.unequipped.large.path,
                frameRel: "",
                showFrame: false,
                isSmall: false,
                isEmpty: true,
                slotLabel: "Vacía #" + card.unequipped.targetCode,
                altSuffix: "slot vacío",
                dialogVariant: "emptyL"
            });
        } else if (state.view === "LARGE_ONLY") {
            addSlot({
                photoRel: card.equipped.large.path,
                frameRel: frameL,
                showFrame: true,
                isSmall: false,
                isEmpty: false,
                slotLabel: "Equipada L",
                altSuffix: "equipada L",
                dialogVariant: "framed"
            });
            addSlot({
                photoRel: card.unequipped.large.path,
                frameRel: "",
                showFrame: false,
                isSmall: false,
                isEmpty: true,
                slotLabel: "Vacía L",
                altSuffix: "vacía L",
                dialogVariant: "emptyL"
            });
        } else {
            // ALL: S + L + Empty S + Empty L (2x2 clean grid)
            addSlot({
                photoRel: card.equipped.small.path,
                frameRel: frameS,
                showFrame: true,
                isSmall: true,
                isEmpty: false,
                slotLabel: "Equipada S",
                altSuffix: "equipada S",
                dialogVariant: "rawS"
            });
            addSlot({
                photoRel: card.equipped.large.path,
                frameRel: frameL,
                showFrame: true,
                isSmall: false,
                isEmpty: false,
                slotLabel: "Equipada L",
                altSuffix: "equipada L",
                dialogVariant: "framed"
            });
            addSlot({
                photoRel: card.unequipped.small.path,
                frameRel: "",
                showFrame: false,
                isSmall: true,
                isEmpty: true,
                slotLabel: "Vacía S",
                altSuffix: "vacía S",
                dialogVariant: "emptyL"
            });
            addSlot({
                photoRel: card.unequipped.large.path,
                frameRel: "",
                showFrame: false,
                isSmall: false,
                isEmpty: true,
                slotLabel: "Vacía L",
                altSuffix: "vacía L",
                dialogVariant: "emptyL"
            });
        }

        tile.appendChild(visualRow);

        const foot = document.createElement("footer");
        foot.className = "card-tile-foot";

        const idSpan = document.createElement("span");
        idSpan.className = "card-id-code";
        idSpan.textContent = "#" + card.cardCode;

        const statusSpan = document.createElement("span");
        statusSpan.className = "card-status-ok";
        statusSpan.appendChild(makeSvgCheck());
        const stTxt = document.createElement("span");
        stTxt.textContent = theme.isLimited ? ("LE " + GRADE_LABELS[state.grade]) : ("Grado " + GRADE_LABELS[state.grade]);
        statusSpan.appendChild(stTxt);

        foot.appendChild(idSpan);
        foot.appendChild(statusSpan);
        tile.appendChild(foot);

        return tile;
    }

    function renderCatalog() {
        const groups = getSortedGroups();
        const query = state.q.trim().toLowerCase();
        const memberFilter = state.member.toLowerCase();

        const frag = document.createDocumentFragment();
        let shownGroups = 0;
        let shownThemes = 0;
        let shownCards = 0;
        let renderedCardIdx = 0;

        for (let gi = 0; gi < groups.length; gi++) {
            const g = groups[gi];
            if (state.group !== "ALL" && String(g.code) !== state.group) continue;

            const matchingThemes = [];
            for (let ti = 0; ti < g.themes.length; ti++) {
                const t = g.themes[ti];
                if (state.type === "LE" && !t.isLimited) continue;
                if (state.type === "NORMAL" && t.isLimited) continue;

                const themeMatchesQuery = !query ||
                    t.name.toLowerCase().includes(query) ||
                    g.name.toLowerCase().includes(query) ||
                    String(t.code).includes(query);

                const matchingCards = [];
                for (let ci = 0; ci < t.cards.length; ci++) {
                    const c = t.cards[ci];
                    if (state.cardType !== "ALL" && String(c.type) !== state.cardType) continue;
                    if (memberFilter && !c.artistName.toLowerCase().includes(memberFilter)) continue;

                    if (!themeMatchesQuery) {
                        const cardMatches =
                            c.artistName.toLowerCase().includes(query) ||
                            String(c.cardCode).includes(query) ||
                            String(c.unequipped.targetCode).includes(query);
                        if (!cardMatches) continue;
                    }
                    matchingCards.push(c);
                }

                if (matchingCards.length > 0) {
                    matchingThemes.push({ theme: t, cards: matchingCards });
                }
            }

            if (matchingThemes.length === 0) continue;

            shownGroups++;
            const section = document.createElement("section");
            section.className = "group-section";
            section.id = "group-" + g.code;
            section.setAttribute("aria-labelledby", "group-heading-" + g.code);

            // Lunar Archway Portal Group Header (Reference 3)
            const header = document.createElement("header");
            header.className = "group-header";

            const arch = document.createElement("div");
            arch.className = "group-arch-portal";
            const moon = document.createElement("div");
            moon.className = "group-arch-moon";
            moon.setAttribute("aria-hidden", "true");
            arch.appendChild(moon);

            if (g.emblem_path) {
                const emb = document.createElement("img");
                emb.className = "group-emblem";
                emb.src = BASE_FILES_PATH + g.emblem_path;
                emb.alt = "Emblema de " + g.name;
                emb.loading = shownGroups > 1 ? "lazy" : "eager";
                emb.decoding = "async";
                arch.appendChild(emb);
            }
            header.appendChild(arch);

            const hText = document.createElement("div");
            hText.className = "group-header-text";

            const titleRow = document.createElement("div");
            titleRow.className = "group-title-row";

            const h2 = document.createElement("h2");
            h2.className = "group-title";
            h2.id = "group-heading-" + g.code;
            h2.textContent = g.name;

            const gCode = document.createElement("span");
            gCode.className = "group-code";
            gCode.textContent = "Grupo " + g.code;

            titleRow.appendChild(h2);
            titleRow.appendChild(gCode);

            const gMeta = document.createElement("div");
            gMeta.className = "group-meta";
            const mSlots = document.createElement("span");
            mSlots.textContent = g.equipableSlot + " slots equipables";
            const mThemes = document.createElement("span");
            mThemes.textContent = matchingThemes.length + (matchingThemes.length === 1 ? " tema" : " temas");
            gMeta.appendChild(mSlots);
            gMeta.appendChild(mThemes);

            hText.appendChild(titleRow);
            hText.appendChild(gMeta);
            header.appendChild(hText);
            section.appendChild(header);

            for (let mti = 0; mti < matchingThemes.length; mti++) {
                const item = matchingThemes[mti];
                const t = item.theme;
                const cards = item.cards;
                shownThemes++;

                const tBlock = document.createElement("div");
                tBlock.className = "theme-block";

                const tHead = document.createElement("div");
                tHead.className = "theme-header";

                const tTitleGroup = document.createElement("div");
                tTitleGroup.className = "theme-title-group";

                const logoPath = t.logoLargePath || t.logoSmallPath;
                if (logoPath) {
                    const logo = document.createElement("img");
                    logo.className = "theme-logo";
                    logo.src = BASE_FILES_PATH + logoPath;
                    logo.alt = "Logo del tema " + t.name;
                    logo.loading = "lazy";
                    logo.decoding = "async";
                    tTitleGroup.appendChild(logo);
                }

                const h3 = document.createElement("h3");
                h3.className = "theme-name";
                h3.textContent = t.name;
                tTitleGroup.appendChild(h3);

                const badges = document.createElement("div");
                badges.className = "theme-badges";

                const edTag = document.createElement("span");
                edTag.className = "pill-tag" + (t.isLimited ? " pill-tag--le" : "");
                edTag.textContent = t.isLimited ? ("Limited Edition #" + t.themeTypeCode) : "Normal";
                badges.appendChild(edTag);

                const cntTag = document.createElement("span");
                cntTag.className = "pill-tag";
                cntTag.textContent = cards.length + (cards.length === 1 ? " carta" : " cartas");
                badges.appendChild(cntTag);

                tHead.appendChild(tTitleGroup);
                tHead.appendChild(badges);
                tBlock.appendChild(tHead);

                const grid = document.createElement("div");
                grid.className = "theme-grid" +
                    (state.view === "LARGE_ONLY" ? " theme-grid--compare" : "") +
                    (state.view === "ALL" ? " theme-grid--full" : "");

                for (let ci = 0; ci < cards.length; ci++) {
                    shownCards++;
                    renderedCardIdx++;
                    grid.appendChild(createCardTile(g, t, cards[ci], renderedCardIdx > 8));
                }

                tBlock.appendChild(grid);
                section.appendChild(tBlock);
            }

            frag.appendChild(section);
        }

        if (shownCards === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            const eh = document.createElement("h2");
            eh.textContent = "Sin coincidencias en el archivo";
            const ep = document.createElement("p");
            ep.textContent = "Prueba limpiando los filtros o buscando por otro tema, integrante o Card ID.";
            const eBtn = document.createElement("button");
            eBtn.type = "button";
            eBtn.className = "btn-primary";
            eBtn.textContent = "Restablecer filtros";
            eBtn.addEventListener("click", resetFilters);
            empty.appendChild(eh);
            empty.appendChild(ep);
            empty.appendChild(eBtn);
            frag.appendChild(empty);
        }

        els.catalog.replaceChildren(frag);
        els.resultsSummary.textContent =
            shownCards.toLocaleString("es-ES") + (shownCards === 1 ? " carta en " : " cartas en ") +
            shownThemes + (shownThemes === 1 ? " tema y " : " temas y ") +
            shownGroups + (shownGroups === 1 ? " grupo" : " grupos");
    }

    function applyFilterRender(useTransition) {
        writeUrlState();
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const paused = document.documentElement.dataset.motion === "paused";
        if (useTransition && !reduced && !paused && typeof document.startViewTransition === "function") {
            document.startViewTransition(function () {
                renderCatalog();
            });
        } else {
            renderCatalog();
        }
    }

    function setGrade(nextGrade) {
        if (!GRADE_LABELS[nextGrade] || nextGrade === state.grade) return;
        state.grade = nextGrade;
        syncGradeControls();
        renderHeroShowcase();
        applyFilterRender(false);
    }

    function resetFilters() {
        state.group = "ALL";
        state.type = "ALL";
        state.cardType = "ALL";
        state.grade = "gradeS";
        state.view = "GALLERY";
        state.member = "";
        state.q = "";

        els.groupSelect.value = state.group;
        els.typeSelect.value = state.type;
        els.cardTypeSelect.value = state.cardType;
        els.viewModeSelect.value = state.view;
        els.searchInput.value = "";
        syncGradeControls();
        renderMemberChips();
        renderHeroShowcase();
        applyFilterRender(false);
    }

    function bindEvents() {
        els.backdropCycleBtn.addEventListener("click", function () {
            state.backdropIdx = (state.backdropIdx + 1) % BACKDROPS.length;
            const nextBg = BACKDROPS[state.backdropIdx];
            document.documentElement.dataset.backdrop = nextBg;
            syncBackdropUI();
            try { localStorage.setItem("sslo-ethereal-backdrop", nextBg); } catch (e) {}
        });

        els.motionToggleBtn.addEventListener("click", function () {
            const isPaused = document.documentElement.dataset.motion === "paused";
            if (isPaused) {
                delete document.documentElement.dataset.motion;
                try { localStorage.removeItem("sslo-ethereal-motion"); } catch (e) {}
            } else {
                document.documentElement.dataset.motion = "paused";
                try { localStorage.setItem("sslo-ethereal-motion", "paused"); } catch (e) {}
            }
            syncMotionButton();
        });

        els.heroGradeButtons.addEventListener("click", function (ev) {
            const btn = ev.target.closest(".grade-pill");
            if (!btn) return;
            setGrade(btn.dataset.grade);
        });

        els.jumpChuuBtn.addEventListener("click", function () {
            state.group = "22001";
            state.type = "ALL";
            state.cardType = "ALL";
            state.member = "";
            state.q = "";
            els.groupSelect.value = "22001";
            els.typeSelect.value = "ALL";
            els.cardTypeSelect.value = "ALL";
            els.searchInput.value = "";
            renderMemberChips();
            applyFilterRender(false);
            els.catalog.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        els.jumpLimitedBtn.addEventListener("click", function () {
            state.group = "ALL";
            state.type = "LE";
            state.member = "";
            els.groupSelect.value = "ALL";
            els.typeSelect.value = "LE";
            renderMemberChips();
            applyFilterRender(false);
            els.catalog.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        els.groupSelect.addEventListener("change", function () {
            state.group = els.groupSelect.value;
            applyFilterRender(false);
        });

        els.typeSelect.addEventListener("change", function () {
            state.type = els.typeSelect.value;
            applyFilterRender(false);
        });

        els.cardTypeSelect.addEventListener("change", function () {
            state.cardType = els.cardTypeSelect.value;
            applyFilterRender(false);
        });

        els.gradeSelect.addEventListener("change", function () {
            setGrade(els.gradeSelect.value);
        });

        els.viewModeSelect.addEventListener("change", function () {
            state.view = els.viewModeSelect.value;
            applyFilterRender(false);
        });

        let searchTimer = null;
        els.searchInput.addEventListener("input", function () {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(function () {
                state.q = els.searchInput.value;
                applyFilterRender(false);
            }, 140);
        });

        els.filterForm.addEventListener("submit", function (ev) {
            ev.preventDefault();
            state.q = els.searchInput.value;
            applyFilterRender(false);
        });

        els.resetBtn.addEventListener("click", resetFilters);

        els.memberStrip.addEventListener("click", function (ev) {
            const chip = ev.target.closest(".member-chip");
            if (!chip) return;
            const clicked = chip.dataset.member;
            state.member = state.member === clicked ? "" : clicked;
            renderMemberChips();
            applyFilterRender(false);
        });

        // Dialog controls
        els.previewCloseBtn.addEventListener("click", function () {
            els.previewDialog.close();
        });

        // Mandatory Safari fallback for <dialog closedby="any"> (Modern Web Guidance)
        if (!("closedBy" in HTMLDialogElement.prototype)) {
            els.previewDialog.addEventListener("click", function (event) {
                if (event.target !== els.previewDialog) return;
                const rect = els.previewDialog.getBoundingClientRect();
                const inside =
                    rect.top <= event.clientY &&
                    event.clientY <= rect.top + rect.height &&
                    rect.left <= event.clientX &&
                    event.clientX <= rect.left + rect.width;
                if (!inside) {
                    els.previewDialog.close();
                }
            });
        }

        els.dialogVariantTabs.addEventListener("click", function (ev) {
            const btn = ev.target.closest(".dialog-tab");
            if (!btn || !state.dialogCtx) return;
            state.dialogCtx.variant = btn.dataset.variant;
            updateDialogContent();
        });

        els.dialogGradeButtons.addEventListener("click", function (ev) {
            const btn = ev.target.closest(".grade-pill");
            if (!btn || !state.dialogCtx) return;
            state.dialogCtx.grade = btn.dataset.grade;
            updateDialogContent();
        });

        els.copyPathBtn.addEventListener("click", function () {
            const txt = els.previewDialogPath.textContent || "";
            if (!txt) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(txt).then(function () {
                    els.copyPathBtn.textContent = "Copiada";
                    setTimeout(function () { els.copyPathBtn.textContent = "Copiar ruta"; }, 1800);
                }).catch(function () {
                    els.copyPathBtn.textContent = "Copiada";
                });
            }
        });
    }

    function init() {
        readUrlState();
        syncMotionButton();
        syncBackdropUI();
        renderStatsRibbon();
        populateGroupSelect();

        els.typeSelect.value = state.type;
        els.cardTypeSelect.value = state.cardType;
        els.viewModeSelect.value = state.view;
        els.searchInput.value = state.q;
        syncGradeControls();
        renderMemberChips();
        renderHeroShowcase();
        bindEvents();
        renderCatalog();
    }

    init();
})();
