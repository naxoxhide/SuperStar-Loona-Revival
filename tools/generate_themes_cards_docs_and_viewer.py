#!/usr/bin/env python3
"""
tools/generate_themes_cards_docs_and_viewer.py
Genera la documentación Markdown exhaustiva (docs/THEMES_CARDS_MAPPING.md)
y el visor interactivo visual (docs/card_catalog_viewer.html) para el chequeo manual de Ignacio.
Incluye tanto las variantes EQUIPADAS (wadceg S y L) como las NO EQUIPADAS / EMPTY (sdhgauwehdnu S y L).
"""

import os
import json
import shutil

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIT_FILE = os.path.join(BASE_DIR, "docs/audit_themes_and_cards.json")
DOCS_MD = os.path.join(BASE_DIR, "docs/THEMES_CARDS_MAPPING.md")
VIEWER_HTML = os.path.join(BASE_DIR, "docs/card_catalog_viewer.html")
VIEWER_ASSETS_DIR = os.path.join(BASE_DIR, "docs/card_catalog_assets")
TEMPLATE_DIR = os.path.join(BASE_DIR, "tools/templates/card_catalog")
OVERRIDES_JSON = os.path.join(BASE_DIR, "data/theme_card_overrides.json")

def main():
    print("[1/3] Cargando audit_themes_and_cards.json...")
    with open(AUDIT_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)

    groups = data["groups"]
    summary = data["summary"]

    print("[2/3] Generando docs/THEMES_CARDS_MAPPING.md...")
    md_lines = []
    md_lines.append("# 📖 Catálogo y Mapeo Técnico Exhaustivo de Temas y Cartas (Dalcomsoft Engine - SSLO)\n")
    md_lines.append("**Proyecto:** Revival Standalone SuperStar LOONA  ")
    md_lines.append(f"**Total de Grupos:** {len(groups)}  ")
    md_lines.append(f"**Total de Temas:** {summary['total_themes']} ({summary['normal_themes']} Normales, {summary['limited_themes']} Limited Edition)  ")
    md_lines.append(f"**Total de Cartas:** {summary['total_cards']} ({summary['normal_cards']} Normales, {summary['prism_cards']} Prismas)  \n")
    md_lines.append("### 📐 Arquitectura de Assets: Equipadas vs. No Equipadas / Empty\n")
    md_lines.append("1. **Cartas EQUIPADAS (`wadceg/`):** Ambas variantes contienen la foto del idol con arte completo:")
    md_lines.append("   - **Equipada (S)** ($85 \\times 120$ px): Miniatura utilizada en la cuadrícula inferior del inventario y en CardBook cuando la carta está obtenida/poseída.")
    md_lines.append("   - **Equipada (L)** ($226 \\times 318$ px): Imagen grande en alta resolución utilizada en los pedestales superiores del inventario, en `CardDetailView`, `CardBookDetailPopup` y durante el gameplay.")
    md_lines.append("2. **Cartas NO EQUIPADAS / EMPTY (`sdhgauwehdnu/`):** Ambas variantes representan el slot vacío / silueta (`cardEmpty` / `artistEmpty` con sufijo CDN `_em.png`):")
    md_lines.append("   - **No Equipada (S)** ($85 \\times 120$ px): Miniatura de slot vacío en inventario o CardBook cuando el jugador no posee la carta.")
    md_lines.append("   - **No Equipada (L)** ($226 \\times 318$ px): Imagen grande de slot vacío en pedestal de inventario cuando no hay carta asignada al slot.")
    md_lines.append("   - **Resolución de Empty:** Dalcom utiliza empty temático específico (`<cardCode>_s/l`) cuando el tema posee bordes/diseño exclusivo; de lo contrario, utiliza el empty canónico del artista (`<artistCode>_s/l`).\n")
    md_lines.append("---\n")

    md_lines.append("## 📌 Índice de Grupos y Eras\n")
    for g_code, g in sorted(groups.items(), key=lambda x: int(x[0])):
        g_anchor = f"grupo-{g_code}-{g['name'].lower().replace(' ', '-').replace('[', '').replace(']', '').replace('+', '').replace('&', '')}"
        md_lines.append(f"- [Grupo {g_code}: {g['name']}](#{g_anchor}) ({len(g['themes'])} temas)")
    md_lines.append("\n---\n")

    for g_code, g in sorted(groups.items(), key=lambda x: int(x[0])):
        g_anchor = f"grupo-{g_code}-{g['name'].lower().replace(' ', '-').replace('[', '').replace(']', '').replace('+', '').replace('&', '')}"
        md_lines.append(f"## <a id=\"{g_anchor}\"></a>Grupo {g_code}: {g['name']}")
        md_lines.append(f"- **Equipable Slots:** {g['equipableSlot']}")
        md_lines.append(f"- **Emblema del Grupo:** [`{g['emblem_path']}`](file://{os.path.join(BASE_DIR, 'app/src/files', g['emblem_path'])})")
        md_lines.append(f"- **Cantidad de Temas:** {len(g['themes'])}\n")

        for t in g["themes"]:
            t_type_badge = "🌟 **LIMITED EDITION (LE)**" if t["isLimited"] else "🔹 **NORMAL**"
            md_lines.append(f"### Tema {t['code']}: {t['name']} — {t_type_badge}")
            md_lines.append(f"- **Theme Code:** `{t['code']}` | **ThemeType Code:** `{t['themeTypeCode']}` | **CardBook Mark:** `{t['cardbookMarkCode']}`")
            if t["logoLargePath"]:
                md_lines.append(f"- **Logo Grande (Equipada):** [`{t['logoLargePath']}`](file://{os.path.join(BASE_DIR, 'app/src/files', t['logoLargePath'])})")
            if t["logoSmallPath"]:
                md_lines.append(f"- **Logo Pequeño (No Equipada):** [`{t['logoSmallPath']}`](file://{os.path.join(BASE_DIR, 'app/src/files', t['logoSmallPath'])})")

            md_lines.append("\n| Miembro / Slot | Tipo | Card ID | Equipada (S) [wadceg] | Equipada (L) [wadceg] | No Equipada (S) [empty] | No Equipada (L) [empty] | Estado |")
            md_lines.append("| :--- | :---: | :---: | :--- | :--- | :--- | :--- | :---: |")

            for c in t["cards"]:
                card_type = "**Prism**" if c["type"] == 1 else "Normal"
                
                eq_s_link = f"[`{c['cardCode']}_s.png`](file://{os.path.join(BASE_DIR, 'app/src/files', c['equipped']['small']['path'])})"
                eq_l_link = f"[`{c['cardCode']}_l.png`](file://{os.path.join(BASE_DIR, 'app/src/files', c['equipped']['large']['path'])})"
                
                empty_target = c['unequipped']['targetCode']
                neq_s_link = f"[`{empty_target}_s_em.png`](file://{os.path.join(BASE_DIR, 'app/src/files', c['unequipped']['small']['path'])})"
                neq_l_link = f"[`{empty_target}_l_em.png`](file://{os.path.join(BASE_DIR, 'app/src/files', c['unequipped']['large']['path'])})"

                status_str = "✅ OK"
                if c["equipped"]["large"].get("isUpscaledFallback"):
                    status_str = "⚠️ Fallback Lanczos"
                elif not c["equipped"]["large"]["exists"] or not c["equipped"]["small"]["exists"]:
                    status_str = "❌ Falta Asset"

                md_lines.append(f"| **{c['artistName']}** | {card_type} | `{c['cardCode']}` | {eq_s_link} | {eq_l_link} | {neq_s_link} | {neq_l_link} | {status_str} |")

            md_lines.append("\n")

    with open(DOCS_MD, "w", encoding="utf-8") as f:
        f.write("\n".join(md_lines))
    print(f"  -> Generado {DOCS_MD}")

    print("[3/3] Generando docs/card_catalog_viewer.html y docs/card_catalog_assets/...")
    os.makedirs(VIEWER_ASSETS_DIR, exist_ok=True)

    shutil.copyfile(os.path.join(TEMPLATE_DIR, "index.html"), VIEWER_HTML)
    shutil.copyfile(os.path.join(TEMPLATE_DIR, "viewer.css"), os.path.join(VIEWER_ASSETS_DIR, "viewer.css"))
    shutil.copyfile(os.path.join(TEMPLATE_DIR, "viewer.js"), os.path.join(VIEWER_ASSETS_DIR, "viewer.js"))

    for sub in ("fonts", "backdrops"):
        src_sub = os.path.join(TEMPLATE_DIR, sub)
        dst_sub = os.path.join(VIEWER_ASSETS_DIR, sub)
        if os.path.isdir(src_sub):
            if os.path.exists(dst_sub):
                shutil.rmtree(dst_sub)
            shutil.copytree(src_sub, dst_sub)

    data_js_path = os.path.join(VIEWER_ASSETS_DIR, "catalog_data.js")
    json_embedded = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    with open(data_js_path, "w", encoding="utf-8") as f:
        f.write("window.AUDIT_DATA = ")
        f.write(json_embedded)
        f.write(";\n")

    print(f"  -> Generado {VIEWER_HTML}")
    print(f"  -> Generado {VIEWER_ASSETS_DIR}/{{viewer.css, viewer.js, catalog_data.js, fonts/, backdrops/}}")

if __name__ == "__main__":
    main()
