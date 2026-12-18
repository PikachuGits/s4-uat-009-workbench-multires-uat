import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "app"
SRC = APP / "src"


def test_app_uses_react_typescript_and_tdesign():
    pkg = json.loads((APP / "package.json").read_text(encoding="utf-8"))
    deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
    assert "react" in deps and "react-dom" in deps
    assert "tdesign-react" in deps
    assert "typescript" in deps
    assert (APP / "tsconfig.json").exists()
    assert (APP / "src" / "main.tsx").exists()
    assert (APP / "src" / "App.tsx").exists()


def test_ten_pages_are_built_with_real_tdesign_components():
    mock = (SRC / "mock.ts").read_text(encoding="utf-8")
    page_ids = re.search(r"export const PAGE_IDS = \[(.*?)\] as const;", mock, re.S).group(1)
    ids = re.findall(r'"([a-z]+)"', page_ids)
    assert len(ids) == 10 and len(set(ids)) == 10

    pages = (SRC / "pages.tsx").read_text(encoding="utf-8")
    app = (SRC / "App.tsx").read_text(encoding="utf-8")
    dialog = (SRC / "components" / "UatDialog.tsx").read_text(encoding="utf-8")
    chart = (SRC / "components" / "ResponsiveChart.tsx").read_text(encoding="utf-8")

    for component in ("Table", "Card", "Row", "Col", "Statistic", "Tree", "Tag", "Input", "Select", "Button", "Space"):
        assert re.search(rf"\b{component}\b", pages), f"pages.tsx 未使用 TDesign {component}"
    assert "Layout" in app and "Menu" in app and "Menu.MenuItem" in app
    assert "Dialog" in dialog and "Form" in dialog and "Form.FormItem" in dialog
    assert "ResizeObserver" in chart and "<svg" in chart
    for page_id in ids:
        assert f'case "{page_id}"' in app


def test_no_remote_data_or_external_script_dependency():
    for path in list(SRC.rglob("*.ts")) + list(SRC.rglob("*.tsx")) + list(SRC.rglob("*.css")):
        text = path.read_text(encoding="utf-8")
        assert not re.search(r"fetch\s*\(|XMLHttpRequest|WebSocket|https?://", text), f"外链或远程请求: {path}"
    dist_index = APP / "dist" / "index.html"
    assert dist_index.exists(), "需要先构建 app/dist（npm run build）"
    html = dist_index.read_text(encoding="utf-8")
    assert not re.search(r'<script[^>]+src="https?://', html, flags=re.IGNORECASE)
    assert not re.search(r'<link[^>]+href="https?://', html, flags=re.IGNORECASE)


def test_uat_script_uses_device_scale_factor_and_chrome_inset():
    script = (ROOT / "tests" / "run_uat.mjs").read_text(encoding="utf-8")
    assert "BROWSER_CHROME_INSET_PX = 88" in script
    assert "deviceScaleFactor: zoom" in script
    assert "screenHeight - BROWSER_CHROME_INSET_PX" in script
    assert "screenWidth * 100 / zoomPercent" not in script
    modal = (ROOT / "tests" / "check_modal_scroll.mjs").read_text(encoding="utf-8")
    assert "deviceScaleFactor = zoomPercent / 100" in modal
    assert "768 - browserChromeInsetPx" in modal
