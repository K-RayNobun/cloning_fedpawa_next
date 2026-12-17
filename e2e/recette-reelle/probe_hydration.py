#!/usr/bin/env python3
"""Hydratation React : local (E2E_PROXY build) vs production réelle."""
import time
from playwright.sync_api import sync_playwright

JS = """() => {
  const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
  if (!btn) return { found: false };
  const keys = Object.keys(btn);
  const reactProps = keys.filter(k => k.startsWith('__react'));
  const props = reactProps.length ? btn[reactProps[0]] : null;
  return {
    found: true,
    reactPropKeys: reactProps,
    hasOnClick: !!(props && props.onClick),
    btnType: btn.getAttribute('type'),
    keysSample: keys.slice(0, 8),
  };
}"""

TAB_JS = """() => {
  const btn = [...document.querySelectorAll('button')].find(b => /créer un compte/i.test(b.innerText) && !/mon/i.test(b.innerText));
  if (!btn) return { found: false };
  const keys = Object.keys(btn);
  const reactProps = keys.filter(k => k.startsWith('__react'));
  return { found: true, reactPropKeys: reactProps };
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for label, url in [
        ("LOCAL", "http://127.0.0.1:3000/authentification"),
        ("PROD ", "https://www.fedpawa.com/authentification"),
    ]:
        ctx = browser.new_context(viewport={"width": 1280, "height": 800}, locale="fr-FR")
        page = ctx.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=45000)
        page.wait_for_timeout(2500)
        tab = page.evaluate(TAB_JS)
        print(f"{label} onglet inscription:", tab)
        print(f"{label} bouton submit  :", page.evaluate(JS))
        ctx.close()
    browser.close()
