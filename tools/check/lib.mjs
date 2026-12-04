/*
 * The browser checks' tools (docs/architecture.md, «Browser checks»): static servers, a headless Chrome with its
 * own empty profile, a small driver over the DevTools protocol, real mouse and key events. No test framework.
 * Chrome: CHROME_PATH, or where it is usually installed. Pictures and the profile go to tools/check/out (ignored).
 */
import { spawn, execFileSync } from "node:child_process"
import { existsSync, mkdirSync } from "node:fs"
import { createServer } from "node:http"
import { readFile, mkdtemp } from "node:fs/promises"
import { join, extname, resolve } from "node:path"
import { tmpdir } from "node:os"
import { pathToFileURL } from "node:url"

// Forward slashes: Vite's module ids use them on Windows too, and the harness pages are matched by them.
export const REPO = resolve(import.meta.dirname, "../..").replaceAll("\\", "/")
export const OUT = join(REPO, "tools", "check", "out")
mkdirSync(OUT, { recursive: true })

const CHROMES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
]
function chromePath() {
  const found = CHROMES.find((path) => path && existsSync(path))
  if (!found) throw new Error("No Chrome found: set CHROME_PATH")
  return found
}
export const CLIENT = `${REPO}/apps/client`
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// UTF-8 said: the styles page has no meta charset, and without it «·» and «í» came out as mojibake.
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" }
export async function serveStatic(dir, port) {
  const root = resolve(dir)
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname)
    if (path === "/") path = "/index.html"
    const file = resolve(join(root, path))
    if (!file.startsWith(root)) return res.writeHead(403).end()
    try {
      const body = await readFile(file)
      res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" }).end(body)
    } catch { res.writeHead(404).end() }
  })
  await new Promise((r) => server.listen(port, "127.0.0.1", r))
  return { url: `http://127.0.0.1:${port}/`, close: () => server.close() }
}

/** The client from source plus pages that exist only here: virtual files, nothing lands in the repository. */
export async function serveHarness(port, pages) {
  const { createServer: vite } = await import(pathToFileURL(`${CLIENT}/node_modules/vite/dist/node/index.js`).href)
  const scratch = {
    name: "scratch-pages",
    enforce: "pre",
    resolveId(id) { const key = id.split("?")[0]; if (pages[key]?.js) return `${CLIENT}${key}` },
    load(id) { const key = id.replace(CLIENT, ""); if (pages[key]?.js) return pages[key].js },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const key = req.url.split("?")[0]
        if (!pages[key]?.html) return next()
        res.setHeader("content-type", "text/html")
        res.end(await server.transformIndexHtml(key, pages[key].html))
      })
    },
  }
  const server = await vite({
    root: CLIENT,
    configFile: `${CLIENT}/vite.config.ts`,
    cacheDir: join(OUT, "vite-cache"),
    logLevel: "error",
    plugins: [scratch],
    server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null },
  })
  await server.listen()
  return { url: `http://127.0.0.1:${port}/`, close: () => server.close() }
}

/** `dir`: where the empty profile goes; the shots (tools/shots) keep theirs apart from the checks'. */
export async function launch(port, dir = OUT) {
  const profile = await mkdtemp(join(dir, "chrome-"))
  const child = spawn(chromePath(), [
    "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run",
    "--no-default-browser-check", "--disable-sync", "--disable-background-networking", "--disable-extensions",
    "--hide-scrollbars", "--force-color-profile=srgb", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank",
  ], { stdio: "ignore" })
  for (let i = 0; i < 100; i++) {
    try { await fetch(`http://127.0.0.1:${port}/json/version`); break } catch { await sleep(150) }
  }
  return {
    page: () => newPage(port),
    close() {
      try {
        if (process.platform === "win32") execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" })
        else child.kill("SIGKILL")
      } catch {}
    },
  }
}

async function newPage(port) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json()
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let next = 0
  const waiting = new Map()
  const p = { errors: [], requests: [] }
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.id) {
      const w = waiting.get(m.id); waiting.delete(m.id)
      return m.error ? w.j(new Error(`${w.method}: ${m.error.message}`)) : w.r(m.result)
    }
    const x = m.params
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning", "assert"].includes(x.type)) p.errors.push(x.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300))
    if (m.method === "Runtime.exceptionThrown") p.errors.push(`exception: ${(x.exceptionDetails.exception?.description ?? x.exceptionDetails.text).slice(0, 300)}`)
    if (m.method === "Log.entryAdded" && ["error", "warning"].includes(x.entry.level) && !/favicon/.test(x.entry.url ?? "")) p.errors.push(`log: ${x.entry.text} ${x.entry.url ?? ""}`)
    if (m.method === "Network.requestWillBeSent") p.requests.push({ method: x.request.method, url: x.request.url })
  }
  const send = (method, params = {}) => new Promise((r, j) => { const id = ++next; waiting.set(id, { r, j, method }); ws.send(JSON.stringify({ id, method, params })) })
  p.send = send
  for (const d of ["Page", "Runtime", "Log", "Network", "DOM"]) await send(`${d}.enable`)
  await send("Emulation.setFocusEmulationEnabled", { enabled: true })

  p.eval = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result.value
  }
  p.init = (source) => send("Page.addScriptToEvaluateOnNewDocument", { source })
  p.size = (width, height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false })
  p.reduced = (on) => send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: on ? "reduce" : "no-preference" }] })
  p.goto = async (url) => {
    await send("Page.navigate", { url })
    await sleep(250)
    await p.until("document.readyState === 'complete' && (document.querySelector('h1') || document.querySelector('[data-ready]'))", 20000, "page load")
    await p.eval("document.fonts.ready.then(() => true)")
  }
  p.until = async (expression, timeout = 9000, what = expression) => {
    const end = Date.now() + timeout
    for (;;) {
      if (await p.eval(`Boolean(${expression})`).catch(() => false)) return true
      if (Date.now() > end) throw new Error(`timed out: ${what}\non screen: ${await p.eval("document.body.innerText.slice(0, 700)")}`)
      await sleep(40)
    }
  }
  p.title = () => p.eval("(document.querySelector('main h1') || document.querySelector('h1'))?.textContent ?? ''")
  p.screen = async (title, timeout = 9000) => {
    await p.until(`(document.querySelector('main h1') || {}).textContent === ${JSON.stringify(title)}`, timeout, `screen ${title}`)
    await sleep(130)
  }
  p.text = (text, timeout = 9000) => p.until(`document.body.innerText.includes(${JSON.stringify(text)})`, timeout, `text ${text}`)

  p.mouse = async (x, y, clickCount = 1) => {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y })
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount })
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount })
  }
  p.park = () => send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 })

  /** Centre of the visible element with this exact name; the prototype panel only when asked. */
  p.find = async (name, { nth = 0, panel = false, enabled = true, timeout = 9000 } = {}) => {
    const expr = `(() => {
      const named = (e) => {
        const by = e.getAttribute('aria-labelledby')
        const t = e.getAttribute('aria-label') || (by && by.split(' ').map((i) => document.getElementById(i)?.textContent ?? '').join(' ')) || e.querySelector('.font-semibold')?.textContent || e.textContent
        return t.trim()
      }
      const els = [...document.querySelectorAll('button,[role=button],[role=switch],[role=checkbox],[role=radio],[role=option],[role=combobox],input,label')].filter((e) => {
        if (!${panel} && e.closest('aside[aria-label=Prototype]')) return false
        if (!e.getClientRects().length) return false
        if (e.tagName === 'INPUT' && e.type === 'checkbox') return false
        if (e.getAttribute('aria-hidden') === 'true') return false
        return named(e) === ${JSON.stringify(name)} || e.id === ${JSON.stringify(name)}
      })
      const e = els[${nth}]
      if (!e) return null
      if (${enabled} && (e.disabled || e.hasAttribute('data-disabled') || e.getAttribute('aria-disabled') === 'true')) return null
      e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
      const r = e.getBoundingClientRect()
      const x = r.x + r.width / 2, y = r.y + r.height / 2
      const at = document.elementFromPoint(x, y)
      if (!at || !(e === at || e.contains(at) || at.closest('label')?.control === e || at.closest('[data-slot=input]')?.contains(e))) return null
      return { x, y }
    })()`
    const end = Date.now() + timeout
    for (;;) {
      const at = await p.eval(expr)
      if (at) return at
      if (Date.now() > end) throw new Error(`no «${name}»\non screen: ${await p.eval("document.body.innerText.slice(0, 700)")}`)
      await sleep(50)
    }
  }
  p.click = async (name, options) => {
    await p.find(name, options)
    await sleep(40)
    const { x, y } = await p.find(name, options) // again: scrolling or an entrance may have moved it
    await p.mouse(x, y)
  }
  const KEYS = { Tab: ["Tab", 9], Enter: ["Enter", 13, "\r"], " ": ["Space", 32, " "], Escape: ["Escape", 27], ArrowDown: ["ArrowDown", 40], ArrowUp: ["ArrowUp", 38], ArrowLeft: ["ArrowLeft", 37], ArrowRight: ["ArrowRight", 39], Home: ["Home", 36], End: ["End", 35], Backspace: ["Backspace", 8], "+": ["Equal", 187, "+"], "-": ["Minus", 189, "-"], "0": ["Digit0", 48, "0"], r: ["KeyR", 82, "r"] }
  p.key = async (key, { shift = false, repeat = false, hold = false } = {}) => {
    const [code, vk, text] = KEYS[key]
    const base = { key, code, windowsVirtualKeyCode: vk, modifiers: shift ? 8 : 0 }
    await send("Input.dispatchKeyEvent", { type: text ? "keyDown" : "rawKeyDown", ...base, text, autoRepeat: repeat })
    if (!hold) await send("Input.dispatchKeyEvent", { type: "keyUp", ...base })
  }
  p.type = async (text) => {
    for (const ch of text) {
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: ch, text: ch })
      await send("Input.dispatchKeyEvent", { type: "keyUp", key: ch })
    }
  }
  p.fill = async (id, text) => {
    await p.eval(`(() => { const e = document.getElementById(${JSON.stringify(id)}); e.scrollIntoView({block:'center'}); e.focus(); e.select() })()`)
    if (text === "") await p.key("Backspace")
    else await p.type(text)
  }
  p.select = async (id, option) => {
    await p.click(id)
    await sleep(180)
    await p.click(option)
    await p.until("![...document.querySelectorAll('[data-slot=select-popup]')].some(e => e.getClientRects().length)", 4000, "list closed")
    await sleep(80)
  }
  p.file = async (path) => {
    const { root } = await send("DOM.getDocument")
    const { nodeId } = await send("DOM.querySelector", { nodeId: root.nodeId, selector: "#proof" })
    await send("DOM.setFileInputFiles", { files: [path], nodeId })
  }
  p.shot = async () => (await send("Page.captureScreenshot", { format: "png" })).data
  p.panel = async (name) => {
    if (await p.eval("innerWidth >= 640")) return p.click(name, { panel: true })
    // The narrow screen's tab names itself (and the server's answer) in its aria-label.
    const opener = await p.eval("document.querySelector('[data-slot=prototype-tab]').getAttribute('aria-label')")
    await p.click(opener)
    await sleep(220)
    await p.click(name, { panel: true })
    await sleep(60)
    if (await p.eval("Boolean(document.querySelector('[data-slot=dialog]:not([data-ending-style])'))")) await p.click("Close", { panel: true })
    await p.until("!document.querySelector('[data-slot=dialog]')", 4000, "panel closed")
  }
  p.close = async () => { try { await send("Page.close") } catch {} ws.close() }
  return p
}

export function report() {
  const rows = []
  return {
    ok(what, passed, detail = "") {
      rows.push(Boolean(passed))
      if (!passed) console.log(`FAIL ${what} ${detail}`)
    },
    done(name) {
      const bad = rows.filter((r) => !r).length
      console.log(`== ${name}: ${rows.length - bad} of ${rows.length} passed`)
      if (bad) process.exitCode = 1
    },
  }
}
