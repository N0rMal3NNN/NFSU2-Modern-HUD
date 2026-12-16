/* FRONTVEX Most Wanted compatibility probe, Phase 1.
 * Official read-only feed only. No game input, page globals, storage or network access.
 * Existing Underground 2 scripts remain isolated from Most Wanted.
 */
(() => {
  "use strict";
  if (location.origin !== "https://nfsrevived.com" || !location.pathname.startsWith("/mw/")) return;
  const origin = location.origin;
  const now = () => performance.now();
  const finite = n => typeof n === "number" && Number.isFinite(n) && n >= 0;
  const maps = {bayview:"Bayview", rockport:"Rockport", palmont:"Palmont", ug1:"Underground 1"};
  let enabled = false, suspended = false, ready = false, subscribed = false;
  let root = null, fields = null, timer = null, lastRequest = -Infinity, lastCar = -Infinity;
  let lastPaint = -Infinity, lastFrame = null;
  function post(type) { window.postMessage({nfsu2:type}, origin); }
  function hide() { if (root) root.style.display = "none"; }
  function mount() {
    if (!ready) return false;
    const host = document.getElementById("ext-overlay");
    const stage = document.getElementById("stage");
    if (!host || !stage || !stage.contains(host)) return false;
    if (root && root.parentNode === host) return true;
    if (root) root.remove();
    root = document.createElement("div");
    root.dataset.frontvexMw = "phase1";
    root.style.cssText = "position:absolute;right:2%;bottom:14%;z-index:10;pointer-events:none;display:none;";
    const shadow = root.attachShadow({mode:"closed"});
    const style = document.createElement("style");
    style.textContent = ":host{all:initial;position:absolute;pointer-events:none}.panel{box-sizing:border-box;color:#fff;background:#11151dea;border:1px solid #c49043;border-left:3px solid #dca94f;border-radius:9px;padding:10px 14px;min-width:140px;font:12px system-ui,sans-serif;text-align:right;box-shadow:0 4px 14px #0005}.brand{font-size:10px;font-weight:700;letter-spacing:1px;color:#e9bb70}.speed{font-size:32px;font-weight:700;line-height:1.2;font-variant-numeric:tabular-nums}.unit{font-size:11px;color:#b6beca}.meta{color:#d4d8e0;font-variant-numeric:tabular-nums}.map{color:#e9bb70;margin-top:5px}";
    const panel = document.createElement("div");
    panel.className = "panel";
    const add = (cls, value) => {
      const el = document.createElement("div");
      el.className = cls; el.textContent = value; panel.appendChild(el); return el;
    };
    add("brand", "FRONTVEX / MW DEV");
    const speed = add("speed", "—"), unit = add("unit", "km/h"), meta = add("meta", "RPM — · G —"), map = add("map", "Map —");
    shadow.appendChild(style); shadow.appendChild(panel); host.appendChild(root);
    fields = {speed, unit, meta, map};
    return true;
  }
  function request() {
    lastRequest = now(); subscribed = true; post("car-on");
  }
  function tick() {
    if (!enabled || suspended) return;
    const age = now() - lastCar;
    if (age > 2500) hide();
    if ((!ready && now()-lastRequest >= 2000) ||
        (ready && age > 5000 && now()-lastRequest >= 10000)) request();
  }
  function start() {
    if (!enabled || suspended || timer !== null) return;
    request(); timer = setInterval(tick, 1000);
  }
  function stop() {
    if (timer !== null) { clearInterval(timer); timer = null; }
    if (subscribed) post("car-off");
    subscribed = false; ready = false; lastCar = -Infinity; lastFrame = null;
    lastPaint = -Infinity; hide();
  }
  window.addEventListener("message", e => {
    if (!enabled || suspended || e.source !== window || e.origin !== origin) return;
    const m = e.data;
    if (!m || m.v !== 1) return;
    if (m.nfsu2 === "feed-ready") {
      ready = Array.isArray(m.feeds) && m.feeds.includes("car") && m.overlay === "ext-overlay";
      if (!ready) hide();
      return;
    }
    if (!ready || m.nfsu2 !== "car" || !Number.isSafeInteger(m.frame) || m.frame < 0) return;
    if (m.frame === lastFrame && now()-lastCar < 2500) return;
    lastFrame = m.frame; lastCar = now();
    const s = m.state || {};
    if (document.hidden || m.car !== true || s.world !== true ||
        (s.driving !== true && s.countdown !== true) || s.paused || s.menu ||
        s.replay || s.photo || s.drone || s.skate || s.loading || s.cutscene || s.finished) {
      hide(); return;
    }
    if (now()-lastPaint < 50) return;
    if (!mount()) return;
    lastPaint = now();
    const mph = m.units === "mph";
    fields.speed.textContent = finite(m.speed) ? String(Math.round(m.speed*(mph?2.236936292:3.6))) : "—";
    fields.unit.textContent = mph ? "mph" : "km/h";
    const gear = Number.isInteger(m.gear) && m.gear >= -1 && m.gear <= 32 ? (m.gear === -1 ? "R" : m.gear === 0 ? "N" : String(m.gear)) : "—";
    fields.meta.textContent = "RPM "+(finite(m.rpm)?Math.round(m.rpm):"—")+" · G "+gear;
    fields.map.textContent = Object.hasOwn(maps,m.map) ? maps[m.map] : "Map —";
    root.style.display = "block";
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
  window.addEventListener("pagehide", () => { suspended = true; stop(); });
  window.addEventListener("pageshow", () => { suspended = false; start(); });
  function setEnabled(value) {
    enabled = value === true;
    if (enabled) start(); else stop();
  }
  // Same existing extension-wide HUD switch, no game-site storage.
  chrome.storage.local.get({hudEnabled:true}, saved => {
    if (chrome.runtime.lastError) return;
    setEnabled(saved.hudEnabled);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.hudEnabled) setEnabled(changes.hudEnabled.newValue ?? true);
  });
})();
