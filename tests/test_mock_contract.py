from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")


def test_mock_has_exactly_ten_named_pages():
    page_ids = re.findall(r'\{id:"([a-z-]+)",name:"[^"]+",group:', HTML)
    assert len(page_ids) == 10
    assert len(set(page_ids)) == 10


def test_required_responsive_components_are_present():
    for token in (
        "data-testid=\"table-scroll\"",
        "data-testid=\"kanban-scroll\"",
        "data-testid=\"kanban-column\"",
        "data-testid=\"responsive-chart\"",
        "data-testid=\"dialog\"",
        "sidebarToggle",
    ):
        assert token in HTML


def test_mock_has_no_external_script_or_remote_data_dependency():
    assert not re.search(r'<script[^>]+src=', HTML, flags=re.IGNORECASE)
    assert not re.search(r'fetch\s*\(|XMLHttpRequest|https?://', HTML, flags=re.IGNORECASE)


def test_mock_modal_declares_viewport_bound_and_body_scroll():
    compact = HTML.replace(" ", "")
    assert "max-height:min(82vh,700px)" in compact
    assert "overflow-y:auto;flex:1 1 auto;min-height:0" in HTML
