// Writes public/client/preview.html and public/staff/preview.html: the live app inside a phone frame.
// Run: node scripts/write-previews.mjs
import fs from "fs";

const { staffSide, websitePage } = JSON.parse(fs.readFileSync("src/parts.json", "utf8"));

const APPS = {
  client: {
    start: "/client/welcome",
    title: "Book an appointment",
    lede: "Book, move and cancel appointments, and see what to have ready for each one.",
  },
  staff: {
    start: "/staff",
    title: "Accountant app",
    lede: "Daily schedule, booking requests, meeting summaries and working hours.",
  },
};
const LINKS = [
  ["client", "/client/preview.html", "Client app"],
  ["staff", "/staff/preview.html", "Accountant app"],
  ["admin", "/admin", "Office dashboard"],
  ["book", "/book", "Website booking page"],
].filter(([k]) => (staffSide || (k !== "staff" && k !== "admin")) && (websitePage || k !== "book"));

const nav = (key) => `  <nav aria-label="Apps">
    <a href="/"><span class="long">All apps</span><span class="short">All</span></a>
${LINKS.map(([k, href, t]) => `    <a href="${href}"${k === key ? ' aria-current="page"' : ""}><span class="long">${t}</span><span class="short">${{ client: "Client", staff: "Accountant", admin: "Office", book: "Website" }[k]}</span></a>`).join("\n")}
  </nav>`;

const page = (key, app) => `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#081935" />
<title>${app.title} | Payroll Accountant 1804</title>
<link rel="icon" href="/favicon.png" type="image/png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&family=Michroma&display=swap" />
<style>
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  @supports (height: 100dvh) { html, body { height: 100dvh; } }
  body { background: #081935; color: #fff; font-family: Manrope, system-ui, sans-serif; overflow: hidden; }
  a { color: inherit; text-decoration: none; }
  a:focus-visible { outline: 2px solid #31c1eb; outline-offset: 3px; }
  .stage { height: 100%; display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; gap: 56px; padding: 16px 40px; }
  .left { justify-self: end; max-width: 300px; }
  .left img { display: block; width: 240px; mix-blend-mode: lighten; }
  h1 { font-family: Michroma, Manrope, sans-serif; font-size: 25px; line-height: 1.3; font-weight: 400; letter-spacing: -.03em; -webkit-text-stroke: .022em currentColor; margin: 36px 0 0; }
  .left p { color: rgba(255,255,255,.75); line-height: 1.55; margin: 12px 0 0; }
  nav { display: grid; width: 230px; }
  nav a { display: flex; align-items: center; min-height: 48px; border-bottom: 1px solid rgba(255,255,255,.15); font-weight: 600; color: rgba(255,255,255,.75); }
  nav a:hover { color: #fff; }
  nav a[aria-current] { color: #fff; }
  nav a[aria-current]::before { content: ""; width: 8px; height: 18px; margin-right: 10px; background: #e5262a; clip-path: polygon(0 5px,100% 0,100% 100%,0 100%); }
  .short { display: none; }

  .fit { width: calc(414px * var(--k,1)); height: calc(868px * var(--k,1)); position: relative; }
  .device { position: absolute; inset: 0 auto auto 0; width: 414px; height: 868px; transform: scale(var(--k,1)); transform-origin: 0 0; border-radius: 64px; background: #05080d; padding: 12px;
    box-shadow: inset 0 0 0 2px #5b6675, inset 0 0 0 5px #0b0f16, 0 30px 80px rgba(0,0,0,.5); }
  .device::before, .device::after { content: ""; position: absolute; width: 4px; border-radius: 2px; background: #5b6675; }
  .device::before { left: -3px; top: 190px; height: 64px; box-shadow: 0 80px 0 #5b6675; }
  .device::after { right: -3px; top: 236px; height: 96px; }
  .screen { position: relative; width: 390px; height: 844px; border-radius: 52px; overflow: hidden; background: #f1f5f9; display: flex; flex-direction: column; }
  .status { height: 50px; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 8px 32px 0 44px; font-size: 16px; font-weight: 700; color: #fff; background: #081935; }
  .island { position: absolute; left: 50%; top: 11px; transform: translateX(-50%); width: 122px; height: 35px; border-radius: 20px; background: #000; }
  .icons { display: flex; align-items: center; gap: 6px; }
  iframe { flex: 1; width: 100%; margin-top: -1px; border: 0; display: block; }
  .home { position: absolute; left: 50%; bottom: 7px; transform: translateX(-50%); width: 134px; height: 5px; border-radius: 3px; background: rgba(11,29,54,.85); pointer-events: none; }

  @media (max-width: 1080px) {
    .stage { grid-template-columns: 1fr; align-content: center; justify-items: center; gap: 10px; padding: 8px 12px; }
    .left { display: none; }
    nav { display: flex; gap: 4px; width: auto; }
    nav a { border: 0; min-height: 44px; padding: 0 10px; font-size: 14px; white-space: nowrap; }
    .long { display: none; } .short { display: inline; }
  }
</style>
</head>
<body>
<div class="stage">
  <div class="left">
    <a href="/" aria-label="Home"><img src="/img/logo.png" alt="Payroll Accountant 1804" /></a>
    <h1>${app.title}</h1>
    <p>${app.lede}</p>
  </div>
  <div class="fit" id="fit"><div class="device"><div class="screen">
    <div class="status" id="status">
      <span id="clock">9:41</span><span class="island" aria-hidden="true"></span>
      <span class="icons" aria-hidden="true">
        <svg width="18" height="12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="6" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg>
        <svg width="27" height="13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="currentColor" opacity=".5"/></svg>
      </span>
    </div>
    <iframe id="app" title="${app.title}" src="${app.start}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads allow-top-navigation-by-user-activation"></iframe>
    <span class="home" aria-hidden="true"></span>
  </div></div></div>
${LINKS.length > 1 ? nav(key) : ""}
</div>
<script>
  (function () {
    var fit = document.getElementById("fit"), frame = document.getElementById("app"), bar = document.getElementById("status"), vv = window.visualViewport;
    // Shrinks the phone to the visible area; iOS Safari changes that as its toolbars show and hide.
    function scale() {
      var h = vv ? vv.height : innerHeight, w = vv ? vv.width : innerWidth;
      var k = Math.min(1, (h - (w <= 1080 ? ${LINKS.length > 1 ? 74 : 20} : 32)) / 868, (w - 24) / 414);
      fit.style.setProperty("--k", Math.max(0.3, k).toFixed(3));
    }
    scale();
    addEventListener("resize", scale); addEventListener("load", scale);
    addEventListener("orientationchange", function () { setTimeout(scale, 250); });
    if (vv) vv.addEventListener("resize", scale);
    if (window.ResizeObserver) new ResizeObserver(scale).observe(document.documentElement);

    // The status bar takes the colour at the top of the app, so it reads as one surface.
    setInterval(function () {
      try {
        var d = frame.contentDocument, el = d.elementFromPoint(6, 3);
        while (el) {
          var c = getComputedStyle(el).backgroundColor, m = c.match(/[\\d.]+/g);
          if (m && /^rgb/.test(c) && (m.length < 4 || +m[3] === 1)) {
            bar.style.background = c;
            bar.style.color = 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2] < 140 ? "#fff" : "#0b1d36";
            return;
          }
          el = el.parentElement;
        }
      } catch (e) {}
    }, 250);

    function tick() { document.getElementById("clock").textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\\s?[AP]M$/, ""); }
    tick(); setInterval(tick, 15000);
  })();
</script>
</body>
</html>
`;

for (const [key, app] of Object.entries(APPS)) {
  if (key === "staff" && !staffSide) {
    fs.rmSync("public/staff", { recursive: true, force: true });
    continue;
  }
  fs.mkdirSync(`public/${key}`, { recursive: true });
  fs.writeFileSync(`public/${key}/preview.html`, page(key, app));
}
console.log("previews written");
