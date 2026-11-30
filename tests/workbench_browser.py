"""Run against a local server or the deployed Workbench in an isolated browser profile."""
import os
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from time import monotonic, sleep

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait

url = os.getenv("WORKBENCH_URL", "http://localhost:4173/cognitive-workbench/")
with TemporaryDirectory() as downloads:
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_experimental_option("prefs", {"download.default_directory": downloads})
    with webdriver.Chrome(options=options) as browser:
        by_id = lambda name: browser.find_element(By.ID, name)
        wait = WebDriverWait(browser, 20)
        browser.get(url)
        wait.until(lambda _: by_id("start").is_enabled())
        for width in [320, 390, 768, 1280]:
            browser.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width": width, "height": 850, "deviceScaleFactor": 1, "mobile": width < 600})
            assert browser.execute_script("return document.documentElement.scrollWidth <= innerWidth"), width
        browser.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width":390, "height":844, "deviceScaleFactor":1,"mobile":True})
        by_id("start").click()
        by_id("timer").click()
        wait.until(lambda _: by_id("clock").text == "02:59")
        by_id("timer").click()
        by_id("reset").click()
        assert by_id("clock").text == "03:00"
        by_id("close").send_keys(Keys.ESCAPE)
        wait.until(lambda _: not by_id("drill").is_displayed())
        by_id("start").click()
        by_id("finish").click()
        assert by_id("total").text == "3 / 15 min"

        today = browser.execute_script("return document.querySelector('#date').dateTime")
        prior = {"days":{today:{"mode":45,"done":{"attention":True},"journal":"Earlier entry"}},"discipline":5}
        browser.execute_script("localStorage.setItem('cognitive-workbench-v1',JSON.stringify(arguments[0]))", prior)
        browser.refresh()
        assert by_id("total").text == "10 / 45 min"
        def choose(id, value):
            browser.execute_script("arguments[0].value=arguments[1];arguments[0].dispatchEvent(new Event('change'))", by_id(id), value)
        choose("mode","15")
        assert by_id("total").text == "10 / 15 min"
        def navigate(section):
            browser.find_element(By.CSS_SELECTOR,'nav a[href="#'+section+'"]').click()
            wait.until(lambda _: by_id(section).is_displayed())
        navigate("explore")
        assert by_id("discipline").get_attribute("value") == "5"
        choose("week","7")
        assert "introduction" in by_id("milestone").text
        navigate("resources")
        assert len(by_id("sources").find_elements(By.TAG_NAME,"a")) == 5
        navigate("review")
        assert by_id("journal").get_attribute("value") == "Earlier entry"
        by_id("journal").send_keys(" and a new observation")
        browser.refresh()
        assert by_id("journal").get_attribute("value").endswith("new observation")
        by_id("export").click()
        wait.until(lambda _: list(Path(downloads).glob("*.md")))
        assert "10 / 15 min" in next(Path(downloads).glob("*.md")).read_text()
        assert len(by_id("history").find_elements(By.CLASS_NAME,"historyrow")) == 7
        print("Verified phone and desktop layouts, timer, compatibility, journal, resource links, and export at", url)
