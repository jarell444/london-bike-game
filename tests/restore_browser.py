"""Run after npm run build:android with Python Playwright and Chromium installed."""
import json
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(error.stack))
    page.route("**/game.html", lambda route: route.fulfill(
        body=Path("dist/game.html").read_text(), content_type="text/html"))
    page.add_init_script("""window.SaveFiles = {
        readCheckpoint: () => sessionStorage.checkpoint,
        storeCheckpoint: raw => { sessionStorage.checkpoint = raw; return true; }
    }""")
    page.goto("http://localhost/game.html")
    page.tap("#btn-open-settings")

    def export():
        page.evaluate("window.bridge = window.SaveFiles; window.SaveFiles = undefined")
        with page.expect_download() as download:
            page.tap("#export-save")
        page.evaluate("window.SaveFiles = window.bridge")
        return json.loads(download.value.path().read_text())

    def select(save):
        page.locator("#save-file").set_input_files({
            "name": "game.json", "mimeType": "application/json",
            "buffer": json.dumps(save).encode()})
        page.wait_for_selector("#restore-dialog")

    def apply():
        page.tap("#apply-import")
        page.wait_for_selector("#restore-success")
        assert page.is_visible("#title-screen")

    before = export()
    after = json.loads(json.dumps(before))
    after["progress"].update(wallet=300, mission1Done=True)
    after["progress"]["bikes"]["starter"]["motor"] = 2
    after["progress"]["bag"]["meal"] = 1
    page.evaluate("restoreProgress('bad')")
    assert "Cannot" in page.inner_text("#backup-status")
    select(after)
    assert "£300" in page.inner_text("#restore-dialog")
    page.tap("#cancel-import")
    assert export() == before
    select(after)
    apply()
    page.tap("#btn-start")
    assert page.inner_text("#hud-wallet") == "£300"
    page.wait_for_selector("#nk-open b:not([hidden])")
    page.tap("#btn-hud-settings")
    resumed = export()
    seconds = resumed["progress"]["stats"]["seconds"]
    assert seconds >= after["progress"]["stats"]["seconds"]
    after["progress"]["stats"]["seconds"] = seconds

    # Resuming a pre-phone checkpoint delivers one text and seeds earlier threads.
    after["progress"]["phone"]["chats"] = [2, 2, 1, 0, 0]
    assert resumed == after
    page.evaluate("localStorage.setItem('soddenGreen.v2.save', 'broken')")
    page.reload()
    page.wait_for_selector("#btn-start")
    assert "£300" in page.inner_text("#btn-start")
    page.tap("#btn-open-settings")
    page.tap("#btn-reset-save")
    page.tap("#cancel-reset")
    page.evaluate("localStorage.removeItem('soddenGreen.v2.save')")
    page.reload()
    page.tap("#btn-start")
    assert page.inner_text("#hud-wallet") == "£300"
    page.wait_for_selector("#nk-open b:not([hidden])")

    page.tap("#btn-hud-settings")
    select(before)
    apply()
    for _ in range(2):
        page.tap("#btn-start")
        page.wait_for_selector("#train")
        assert page.is_visible("#blackout")
        page.tap("#skip-train")
        page.wait_for_selector("#blackout", state="hidden")
        assert page.inner_text("#hud-wallet") == "£0"
        page.reload()

    page.tap("#btn-open-settings")
    # Exercise the same JS entry point used by Android's document picker.
    page.evaluate("data => restoreProgress(JSON.stringify(data))", after)
    apply()
    page.tap("#btn-open-settings")
    page.tap("#btn-replay-intro")
    page.wait_for_selector("#train")
    assert page.is_visible("#blackout")
    page.wait_for_selector("#blackout", state="hidden", timeout=45000)
    page.wait_for_selector("#phone-popup.show")
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("chromium"))
        check(browser.new_page(viewport={"width": 800, "height": 360}, has_touch=True))
        browser.close()
