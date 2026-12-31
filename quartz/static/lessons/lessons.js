// เปลี่ยนโน้ตที่มี cssclasses "lesson" และ "scene-<ชื่อ>" ให้เป็นบทเรียนแบบภาพเคลื่อนไหว
// ข้อความของแต่ละขั้นมาจากหัวข้อ ## ในไฟล์ Markdown ไฟล์นี้มีเฉพาะภาพและส่วนที่กดลองได้
// สีมาจาก class ใน custom.scss (c1-c5, on, bad, card, ink ฯลฯ) เพื่อให้ตามโหมดสว่างและมืด
// ถ้า JavaScript ไม่ทำงาน ผู้อ่านยังอ่านโน้ตเต็มๆ ได้ตามปกติ

const BASE = new URL("../../", import.meta.url).pathname
const still = matchMedia("(prefers-reduced-motion: reduce)").matches
const eyes = (x, y, g = 8, r = 2.6) =>
  `<circle cx="${x - g}" cy="${y}" r="${r}" class="ink"/><circle cx="${x + g}" cy="${y}" r="${r}" class="ink"/>`
const bean = (x, y, rx, ry, cls) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${cls}"/>`
// ส่วนที่หรี่ลงมีแผ่นรองสีเดียวกับพื้น เส้นด้านหลังจึงไม่ทะลุขึ้นมา
const fade = (inner, opacity) =>
  (opacity < 1 ? `<g class="under">${inner.replace(/<text.*?<\/text>/g, "")}</g>` : "") + `<g opacity="${opacity}">${inner}</g>`
const wire = (a, b, hit) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="wire${hit ? " hit" : ""}"/>`
const mark = (x, y, ok, r = 12) =>
  `<circle cx="${x}" cy="${y}" r="${r}" class="${ok ? "on" : "bad"}"/><path d="${ok ? `M${x - r / 2} ${y}l${r / 3} ${r * 0.4} ${r * 0.65}-${r * 0.75}` : `M${x - r * 0.4} ${y - r * 0.4}l${r * 0.8} ${r * 0.8}m0-${r * 0.8}l-${r * 0.8} ${r * 0.8}`}" class="mark"/>`

function movePacket(stage, a, b) {
  const packet = stage.querySelector(".packet")
  const at = (f) => `translate(${a[0] + (b[0] - a[0]) * f}px, ${a[1] + (b[1] - a[1]) * f}px)`
  packet.style.transform = at(0.5)
  if (!still) packet.animate([{ transform: at(0.15) }, { transform: at(0.5) }], { duration: 900, easing: "ease-out" })
}

// ---------- ฉาก: ทีมโมเดล ----------
const AT = { you: [56, 176], sonnet: [180, 176], opus: [180, 58], haiku: [304, 92], files: [304, 240] }

function drawTeam(s, off = {}) {
  const on = s.on ?? []
  const group = (k, inner) =>
    fade(inner, off[k] ? 0.18 : on.length && !on.includes(k) ? 0.5 : 1)
  const line = (a, b) => {
    if (off[a] || off[b]) return ""
    const hit = s.move?.includes(a) && s.move.includes(b)
    return wire(AT[a], AT[b], hit)
  }
  const lamp = s.test ? mark(332, 254, s.test === "ok", 9) : ""
  const filesLabel = { ok: "เทสต์ผ่าน", bad: "เทสต์ไม่ผ่าน" }[s.test] ?? "ไฟล์งาน"
  const helpers = `<rect x="258" y="74" width="92" height="36" rx="18" class="c4"/>` +
    [276, 304, 332].map((x) => bean(x, 92, 13, 13, "c1") + eyes(x, 91, 4.5, 1.9)).join("")
  const pages = [0, 1, 2]
    .map((i) => `<path d="M${280 + i * 7} ${232 - i * 7}h24l10 10v30h-34z" class="card"/>`)
    .join("")
  const memory = Array.from({ length: 8 }, (_, i) =>
    `<circle cx="${138 + i * 12}" cy="246" r="4.5" class="${i < s.memory ? (s.memory > 6 ? "bad" : "on") : "empty"}"/>`).join("")
  return `<svg viewBox="0 0 360 310" role="img" aria-label="แผนภาพการส่งงานระหว่างคุณ Sonnet Haiku และ Opus">
${line("you", "sonnet")}${line("sonnet", "opus")}${line("sonnet", "haiku")}${line("sonnet", "files")}${line("haiku", "files")}
${group("you", `${bean(56, 174, 28, 30, "milk")}${eyes(57, 170, 8)}<path d="M50 182q6 5 13 0" class="line"/><text x="56" y="224">คุณ</text>`)}
${group("sonnet", `<path d="M180 146q-3-13-19-14 1 14 19 14zM180 146q2-17 20-18 0 17-20 18z" class="c4"/>${bean(180, 175, 38, 31, "c2")}${eyes(180, 170, 12, 3.4)}<path d="M172 182q8 6 16 0" class="line"/><text x="180" y="224">Sonnet หัวหน้า</text>`)}
${group("opus", `${bean(180, 56, 34, 29, "c3")}<circle cx="170" cy="54" r="9" class="line"/><circle cx="190" cy="54" r="9" class="line"/>${eyes(180, 54, 10)}<path d="M174 71q6 4 12 0" class="line"/><text x="180" y="18">Opus ที่ปรึกษา</text>`)}
${group("haiku", `${helpers}<text x="304" y="60">Haiku ผู้ช่วย</text>`)}
${group("files", `${pages}<path d="M300 232h18M300 239h18M300 246h12" class="rule"/>${lamp}<text x="304" y="288">${filesLabel}</text>`)}
${memory}<text x="180" y="272">ความจำที่ใช้ไป</text>
${s.move ? '<g class="packet"><rect x="-11" y="-14" width="22" height="28" rx="4" class="on"/><path d="M-5-5h10M-5 1h10M-5 7h6" class="mark"/></g>' : ""}</svg>`
}

function showTeam(stage, s, off) {
  stage.innerHTML = drawTeam(s, off)
  if (s.move) movePacket(stage, AT[s.move[0]], AT[s.move[1]])
}

function tryTeam(stage, panel) {
  const on = { haiku: true, opus: true, hard: true }
  const labels = { haiku: "มี Haiku ช่วยค้นหา", opus: "มี Opus ให้ปรึกษา", hard: "งานยาก เทสต์พังซ้ำ" }
  panel.innerHTML =
    Object.entries(labels).map(([k, t]) => `<button type="button" class="switch" role="switch" data-k="${k}" aria-checked="true">${t}<i></i></button>`).join("") +
    '<div class="result" role="status"></div>'
  const update = () => {
    const { haiku, opus, hard } = on
    const stuck = hard && !opus
    const move = stuck ? ["sonnet", "files"] : !haiku ? ["files", "sonnet"] : hard ? ["opus", "sonnet"] : ["sonnet", "you"]
    showTeam(stage, { memory: (haiku ? 2 : 6) + (stuck ? 2 : hard ? 1 : 0), test: stuck ? "bad" : "ok", move }, { haiku: !haiku, opus: !opus })
    const [title, text] =
      stuck && !haiku ? ["ติดทั้งสองทาง", "Sonnet ต้องค้นเองจนความจำเต็ม แล้วยังวนแก้จุดเดิมเพราะไม่มีใครให้มุมมองใหม่"]
      : stuck ? ["วนอยู่ที่เดิม", "เทสต์พังซ้ำแต่ไม่มีที่ปรึกษา Sonnet จึงลองวิธีเดิมไปเรื่อยๆ"]
      : !haiku ? ["เสร็จ แต่ความจำเกือบเต็ม", "Sonnet ต้องเปิดไฟล์ค้นหาเอง เนื้อหาไฟล์จึงมากองในบทสนทนาหลัก"]
      : hard ? ["ผ่านได้ด้วยคำแนะนำ", "ติดแล้วถาม Opus ครั้งเดียว จากนั้น Sonnet แก้ต่อเอง"]
      : ["งานง่ายจบเร็ว", opus ? "Opus ว่างอยู่ก็ไม่เป็นไร ถูกเรียกเฉพาะตอนจำเป็น" : "งานแบบนี้ไม่มีที่ปรึกษาก็ผ่านได้"]
    panel.querySelector(".result").innerHTML = `<b>${title}</b>${text}`
  }
  panel.querySelectorAll(".switch").forEach((b) => (b.onclick = () => {
    on[b.dataset.k] = !on[b.dataset.k]
    b.setAttribute("aria-checked", on[b.dataset.k])
    update()
  }))
  update()
}

// ---------- ฉาก: เส้นแบ่งความมั่นใจ ----------
// [ความมั่นใจ, ตอบผิดหรือไม่] เป็นตัวเลขสมมติ
const QUESTIONS = [[12, 0], [24, 1], [33, 0], [41, 1], [56, 1], [63, 0], [72, 0], [76, 1], [83, 0], [88, 0], [93, 0], [97, 0]]

function showGate(stage, { line = null, wrong = false }) {
  const x = (v) => 30 + v * 3
  const dots = QUESTIONS.map(([v, bad], i) => {
    const [cx, cy, w] = [x(v), [88, 146, 204, 117, 175][i % 5], bad && wrong]
    return w ? mark(cx, cy, false, 13)
      : bean(cx, cy, 14, 12, line !== null && v >= line ? "c2" : "milk") + eyes(cx, cy, 4.5, 1.9)
  }).join("")
  stage.innerHTML = `<svg viewBox="0 0 360 310" role="img" aria-label="จุดคำถามเรียงตามความมั่นใจ พร้อมเส้นแบ่ง">
${line === null
    ? `<text x="180" y="30">คำถาม ${QUESTIONS.length} ข้อ</text>`
    : `<rect x="${x(line)}" y="54" width="${360 - x(line)}" height="180" class="zone"/><line x1="${x(line)}" x2="${x(line)}" y1="46" y2="240" class="wire hit"/><text x="12" y="30" text-anchor="start">ส่งให้โมเดลหลัก</text><text x="348" y="30" text-anchor="end">โค้ดทำต่อเอง</text>`}
${dots}<line x1="30" x2="330" y1="254" y2="254" class="wire"/><text x="24" y="280" text-anchor="start">ไม่แน่ใจ</text><text x="336" y="280" text-anchor="end">มั่นใจมาก</text></svg>`
}

function tryGate(stage, panel) {
  panel.innerHTML = '<label for="lesson-line">ต้องมั่นใจแค่ไหนจึงให้ทำต่อเอง</label><input type="range" id="lesson-line" min="5" max="100" value="60"><div class="result" role="status"></div>'
  const input = panel.querySelector("input")
  const update = () => {
    const passed = QUESTIONS.filter(([v]) => v >= +input.value)
    const wrong = passed.filter(([, bad]) => bad).length
    showGate(stage, { line: +input.value, wrong: true })
    panel.querySelector(".result").innerHTML =
      `<b>${wrong ? `ทำผิดโดยไม่มีใครตรวจ ${wrong} ข้อ` : "ไม่มีข้อผิดหลุดไป"}</b>โค้ดทำต่อเอง ${passed.length} ข้อ ส่งให้โมเดลหลัก ${QUESTIONS.length - passed.length} ข้อ` +
      (wrong ? "" : passed.length >= 4 ? " ลงตัวแล้ว" : " แต่โมเดลเล็กแทบไม่ได้ช่วย")
  }
  input.oninput = update
  update()
}

// ---------- ฉาก: MCP client ล็อกอินผ่าน Entra ID ด้วย PKCE ----------
const AUTH_AT = { user: [62, 62], client: [62, 200], entra: [294, 76], server: [294, 214], thief: [178, 40] }

function drawAuth(s) {
  const on = s.on ?? []
  const group = (k, inner) => fade(inner, on.length && !on.includes(k) ? 0.45 : 1)
  const line = (a, b) => {
    const hit = s.move?.includes(a) && s.move.includes(b)
    return wire(AUTH_AT[a], AUTH_AT[b], hit)
  }
  const tag = (x, y, text, cls, textCls) => {
    const w = text.length * 7.6 + 16
    return `<rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="12" class="${cls}"/><text class="${textCls}" x="${x}" y="${y + 5}">${text}</text>`
  }
  return `<svg viewBox="0 0 360 310" role="img" aria-label="แผนภาพการล็อกอินระหว่างผู้ใช้ MCP client Entra ID และ MCP server">
${line("client", "server")}${line("client", "entra")}${line("user", "entra")}<path d="M62 116v50" class="wire"/>${s.thief ? line("thief", "entra") : ""}
${group("user", `${bean(62, 60, 28, 30, "milk")}${eyes(63, 56, 8)}<path d="M56 68q6 5 13 0" class="line"/><text x="62" y="110">ผู้ใช้</text>`)}
${group("client", `<rect x="28" y="172" width="68" height="46" rx="8" class="c5"/><rect x="33" y="177" width="58" height="36" rx="4" class="screen"/><path d="M41 188l7 6-7 6M53 201h12" class="prompt"/><path d="M20 218h84l-6 9H26z" class="c5"/><text x="62" y="246">MCP client</text>`)}
${group("entra", `<path d="M294 36l32 11v26q0 27-32 39-32-12-32-39V47z" class="c2"/><path d="M294 36l32 11v26q0 27-32 39z" class="c4"/><circle cx="294" cy="68" r="9" class="milk"/><path d="M290 74h8l3 17h-14z" class="milk"/><text x="294" y="22">Entra ID</text>`)}
${group("server", `${[182, 206, 230].map((y) => `<rect x="260" y="${y}" width="68" height="20" rx="6" class="card"/><circle cx="271" cy="${y + 10}" r="3.5" class="on"/><path d="M281 ${y + 10}h36" class="rule"/>`).join("")}<text x="294" y="270">MCP server</text>`)}
${s.thief ? `${bean(178, 40, 25, 27, "kuro")}<rect x="158" y="28" width="40" height="14" rx="7" class="milk"/>${eyes(178, 35, 8)}<text x="178" y="86">คนร้าย</text>` : ""}
${s.verifier ? tag(62, 268, "verifier", "c1", "ink") : ""}${s.challenge ? tag(294, 126, "challenge", "c1", "ink") : ""}
${s.entra === undefined ? "" : mark(330, 44, s.entra)}${s.server === undefined ? "" : mark(334, 180, s.server)}
${s.move ? `<g class="packet">${tag(0, 0, s.label, "on", "on-text")}</g>` : ""}</svg>`
}

function showAuth(stage, s) {
  stage.innerHTML = drawAuth(s)
  if (s.move) movePacket(stage, AUTH_AT[s.move[0]], AUTH_AT[s.move[1]])
}

function tryAuth(stage, panel) {
  const on = { pkce: true, thief: false, aud: true, scope: true }
  const labels = { pkce: "ใช้ PKCE", thief: "มีคนร้ายดัก code ได้", aud: "token ออกให้ server นี้", scope: "token มีสิทธิ์ mcp.access" }
  panel.innerHTML =
    Object.entries(labels).map(([k, t]) => `<button type="button" class="switch" role="switch" data-k="${k}" aria-checked="${on[k]}">${t}<i></i></button>`).join("") +
    '<div class="result" role="status"></div>'
  const update = () => {
    const keys = { verifier: on.pkce, challenge: on.pkce }
    const [state, title, text] =
      on.thief && !on.pkce ? [{ move: ["entra", "thief"], label: "token", thief: true }, "คนร้ายได้ token ไป", "Entra ID เห็นแค่ code ที่ถูกต้อง จึงแยกไม่ออกว่าใครเป็นคนมาแลก"]
      : on.thief ? [{ ...keys, move: ["thief", "entra"], label: "code", thief: true, entra: false }, "แลกไม่ได้", "คนร้ายมี code แต่ไม่มี verifier ซึ่งไม่เคยออกจาก client ก่อนถึงขั้นแลก Entra ID จึงปฏิเสธ"]
      : !on.aud ? [{ ...keys, move: ["server", "client"], label: "401", server: false }, "server ตอบ 401", "token นี้ออกให้ API อื่น ค่า aud ไม่ตรง ต้องปฏิเสธแม้ลายเซ็นจะถูกต้อง"]
      : !on.scope ? [{ ...keys, move: ["server", "client"], label: "403", server: false }, "server ตอบ 403", "token ถูกต้องแต่สิทธิ์ไม่พอ server บอก scope ที่ขาด เพื่อให้ client ขอเพิ่มได้"]
      : [{ ...keys, move: ["client", "server"], label: "token", server: true }, "เรียก tool ได้", on.pkce ? "ทุกด่านผ่าน" : "ครั้งนี้ผ่าน แต่ไม่มีอะไรกันการขโมย code ลองเปิดคนร้ายดู ส่วน client ที่ทำตามสเปก MCP ต้องใช้ PKCE เสมอ"]
    showAuth(stage, state)
    panel.querySelector(".result").innerHTML = `<b>${title}</b>${text}`
  }
  panel.querySelectorAll(".switch").forEach((b) => (b.onclick = () => {
    on[b.dataset.k] = !on[b.dataset.k]
    b.setAttribute("aria-checked", on[b.dataset.k])
    update()
  }))
  update()
}

// ---------- ฉาก: นับลูกค้าด้วย ontology และ knowledge graph ----------
// คนและตัวเลขสมมติ: buy = เคยซื้อ, pay = จ่ายอยู่, acc = จำนวนบัญชี
const PEOPLE = [
  { name: "มะลิ", cls: "c1", buy: 1, pay: 1, acc: 2 },
  { name: "ก้อง", cls: "c2", buy: 1, pay: 1, acc: 1 },
  { name: "ฝน", cls: "c5", buy: 1, acc: 1 },
  { name: "ต้น", cls: "c3", buy: 1 },
  { name: "นุ่น", cls: "milk", acc: 1 },
  { name: "บอส", cls: "c4", acc: 1 },
]
const SYSTEMS = { buy: "ฝ่ายขาย", pay: "ฝ่ายบัญชี", acc: "ระบบสมาชิก" }
const rowsOf = (k) => PEOPLE.flatMap((p) => Array(p[k] ?? 0).fill(p))
const person = (p, x, y) =>
  `${bean(x, y, 16, 15, p.cls)}<rect x="${x - 12}" y="${y - 7}" width="24" height="12" rx="6" class="milk"/>${eyes(x, y - 1, 5, 2)}<text x="${x}" y="${y + 33}">${p.name}</text>`

// ข้อมูลแยกสามระบบ แต่ละช่องคือหนึ่งแถว
function drawSystems({ counts, pick, title }) {
  const cards = Object.entries(SYSTEMS).map(([k, label], i) => {
    const x = 8 + i * 118
    const rows = rowsOf(k)
    return fade(`<rect x="${x}" y="46" width="108" height="186" rx="14" class="card"/>` +
      rows.map((p, n) => person(p, x + 30 + (n % 2) * 48, 72 + Math.floor(n / 2) * 58)).join("") +
      `<text x="${x + 54}" y="256">${label}</text>${counts ? `<text x="${x + 54}" y="280">${rows.length} แถว</text>` : ""}`,
      pick && pick !== k ? 0.35 : 1)
  }).join("")
  return `<text x="180" y="28">${title}</text>${cards}`
}

// ความหมาย (ยังไม่มีชื่อคน) และข้อมูลจริงใช้ผังเดียวกัน ให้เห็นว่ากราฟเติมลงในนิยาม
const CONCEPTS = { pay: ["การจ่าย", 76, 48], buy: ["การซื้อ", 236, 48], acc: ["บัญชี", 180, 246] }
const concept = (k, hit) => {
  const [label, x, y] = CONCEPTS[k]
  return `<rect x="${x - 40}" y="${y - 16}" width="80" height="32" rx="16" class="${hit ? "on" : "card"}"/><text class="${hit ? "on-text" : ""}" x="${x}" y="${y + 5}">${label}</text>`
}
const link = (k, x, hit) => {
  const [, cx, cy] = CONCEPTS[k]
  return k === "acc" ? wire([x, 186], [cx, cy - 16], hit) : wire([x, 122], [cx, cy + 16], hit)
}

function drawMeaning() {
  return `${wire([166, 124], [76, 64])}${wire([194, 124], [236, 64], true)}${wire([180, 165], [180, 230])}
<text x="92" y="106" text-anchor="end">จ่ายอยู่</text><text x="232" y="106" text-anchor="start">เคยซื้อ</text><text x="192" y="216" text-anchor="start">มี</text>
${Object.keys(CONCEPTS).map((k) => concept(k, k === "buy")).join("")}
<circle cx="180" cy="142" r="23" class="card"/><text x="180" y="147">คน</text>
<text x="180" y="294">ลูกค้า = คนที่เคยซื้อ</text>`
}

function drawGraph({ pick, title }) {
  const x = (i) => 34 + i * 58.4
  const lines = PEOPLE.flatMap((p, i) => Object.keys(CONCEPTS).filter((k) => p[k]).map((k) => [k === pick, link(k, x(i), k === pick)]))
  return `${lines.sort((a, b) => a[0] - b[0]).map((l) => l[1]).join("")}
${Object.keys(CONCEPTS).map((k) => concept(k, k === pick)).join("")}
${PEOPLE.map((p, i) => fade(person(p, x(i), 142), pick && !p[pick] ? 0.35 : 1)).join("")}
<text x="180" y="294">${title}</text>`
}

function showCount(stage, { view, ...s }) {
  stage.innerHTML = `<svg viewBox="0 0 360 310" role="img" aria-label="แผนภาพการนับลูกค้าจากสามระบบ">${{ systems: drawSystems, meaning: drawMeaning, graph: drawGraph }[view](s)}</svg>`
}

function tryCount(stage, panel) {
  const defs = { "": "ยังไม่นิยาม", buy: "เคยซื้อ", pay: "จ่ายอยู่", acc: "มีบัญชี" }
  let pick = ""
  let merge = true
  panel.innerHTML = `<div class="choices" role="group" aria-label="ลูกค้าคือคนที่"><span>ลูกค้าคือคนที่</span>${Object.entries(defs).map(([k, t]) => `<button type="button" data-d="${k}">${t}</button>`).join("")}</div>
<button type="button" class="switch" role="switch" aria-checked="true">รวมคนซ้ำเป็นคนเดียว<i></i></button><div class="result" role="status"></div>`
  const update = () => {
    const rows = pick ? rowsOf(pick).length : Object.keys(SYSTEMS).reduce((n, k) => n + rowsOf(k).length, 0)
    const n = merge ? PEOPLE.filter((p) => !pick || p[pick]).length : rows
    const title = merge ? (pick ? `ลูกค้า ${n} คน` : `ทุกคนในระบบ ${n} คน`) : `นับได้ ${n} แถว`
    showCount(stage, merge ? { view: "graph", pick, title } : { view: "systems", pick, counts: true, title })
    const text =
      !pick && merge ? "รู้แล้วว่าใครเป็นใคร แต่ยังไม่รู้ว่าใครนับเป็นลูกค้า จึงได้ทุกคนที่มีอยู่ในระบบ"
      : !pick ? "นับทุกแถวจากทุกระบบ คนเดียวกันจึงถูกนับหลายครั้ง"
      : pick === "acc" && merge ? "มะลิมีสองบัญชี แต่นับเป็นคนเดียว"
      : pick === "acc" ? "มะลิมีสองบัญชี จึงถูกนับสองครั้ง นิยามชัดแล้วแต่ข้อมูลยังไม่เชื่อมกัน"
      : "ฝั่งนี้ไม่มีคนซ้ำ จะรวมหรือไม่รวมก็ได้เลขเดิม สิ่งที่เปลี่ยนคำตอบคือนิยาม"
    panel.querySelector(".result").innerHTML = `<b>${title}</b>${text}`
    panel.querySelectorAll("[data-d]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.d === pick))
    panel.querySelector(".switch").setAttribute("aria-checked", merge)
  }
  panel.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { pick = b.dataset.d; update() }))
  panel.querySelector(".switch").onclick = () => { merge = !merge; update() }
  update()
}

// ---------- รายชื่อฉาก: steps เรียงตามหัวข้อ ## ในโน้ต, try คือหัวข้อสุดท้าย ----------
const SCENES = {
  "model-team": {
    show: showTeam,
    try: tryTeam,
    steps: [
      { on: ["you", "sonnet"], move: ["you", "sonnet"], memory: 1 },
      { on: ["sonnet", "haiku"], move: ["sonnet", "haiku"], memory: 1 },
      { on: ["haiku", "files", "sonnet"], move: ["haiku", "sonnet"], memory: 2 },
      { on: ["sonnet", "files"], move: ["sonnet", "files"], memory: 3, test: "bad" },
      { on: ["sonnet", "opus"], move: ["opus", "sonnet"], memory: 4, test: "bad" },
      { on: ["sonnet", "files", "you"], move: ["sonnet", "you"], memory: 4, test: "ok" },
    ],
  },
  "entra-mcp-pkce": {
    show: showAuth,
    try: tryAuth,
    steps: [
      { on: ["client", "server"], move: ["server", "client"], label: "401", server: false },
      { on: ["client", "server"], move: ["server", "client"], label: "metadata" },
      { on: ["client", "entra"], move: ["entra", "client"], label: "endpoints" },
      { on: ["client"], verifier: true },
      { on: ["user", "entra", "client"], move: ["user", "entra"], label: "challenge", verifier: true },
      { on: ["entra", "client"], move: ["entra", "client"], label: "code", verifier: true, challenge: true },
      { on: ["entra", "client"], move: ["client", "entra"], label: "code + verifier", challenge: true, entra: true },
      { on: ["client", "server"], move: ["client", "server"], label: "token", server: true },
    ],
  },
  "count-customers": {
    show: showCount,
    try: tryCount,
    steps: [
      { view: "systems", title: "มีลูกค้ากี่คน?" },
      { view: "systems", counts: true, title: "4 หรือ 2 หรือ 6 หรือ 12?" },
      { view: "meaning" },
      { view: "graph", title: "6 คนจาก 12 แถว" },
      { view: "graph", pick: "buy", title: "ลูกค้า 4 คน" },
    ],
  },
  "confidence-line": {
    show: showGate,
    try: tryGate,
    steps: [{}, { line: 70 }, { line: 50, wrong: true }, { line: 80, wrong: true }],
  },
}

// ---------- ความคืบหน้า เก็บในเบราว์เซอร์ของผู้อ่าน ----------
const KEY = "second-brain-seen"
const slugOf = (path) => decodeURIComponent(path).slice(BASE.length).replace(/\/$/, "").toLowerCase()
const loadSeen = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {} } catch { return {} }
}
const saveSeen = (seen) => {
  try { localStorage.setItem(KEY, JSON.stringify(seen)) } catch {}
}
const markSeen = (slug) => saveSeen({ ...loadSeen(), [slug]: 1 })

// ---------- บทเรียน ----------
let current = null

function mountLesson(article, scene) {
  // Quartz ห่อแต่ละย่อหน้าด้วย div เช่น <div class="el-h2"><h2>
  const content = article.querySelector(".markdown-rendered") ?? article
  const find = (node, tag) =>
    node.nodeName === tag ? node : node.classList?.contains(`el-${tag.toLowerCase()}`) ? node.querySelector(tag) : null
  const groups = []
  for (const node of content.childNodes) {
    if (find(node, "HR")) break
    const heading = find(node, "H2")
    if (heading) groups.push({ id: heading.id, title: heading.dataset.heading ?? heading.textContent.trim(), nodes: [] })
    groups.at(-1)?.nodes.push(node)
  }
  if (groups.length !== scene.steps.length + 1) {
    console.warn(`บทเรียนนี้มี ${groups.length} หัวข้อ แต่ฉากต้องการ ${scene.steps.length + 1}`)
    return
  }
  const steps = groups.map(({ id, title, nodes }) => {
    const section = document.createElement("section")
    nodes[0].before(section)
    section.append(...nodes)
    return { id, title, section }
  })

  const box = document.createElement("div")
  box.className = "lesson-box"
  box.innerHTML = '<div class="stage"></div><div class="words" aria-live="polite"></div><div class="panel"></div><div class="nav"><button type="button" data-a="prev">ย้อน</button><button type="button" data-a="auto">เล่น</button><button type="button" data-a="next">ถัดไป</button></div><ol class="steps"></ol>'
  steps[0].section.before(box)
  const [stage, words, panel, nav, list] = box.children
  words.append(...steps.map((s) => s.section))
  steps.forEach((s, i) => {
    const li = document.createElement("li")
    const b = document.createElement("button")
    b.type = "button"
    b.textContent = s.title
    b.onclick = () => { stop(); go(i) }
    li.append(b)
    list.append(li)
  })

  const last = steps.length - 1
  const button = (a) => nav.querySelector(`[data-a=${a}]`)
  const slug = slugOf(location.pathname)
  let index = -1
  let timer = null

  function go(i, updateUrl = true) {
    index = Math.min(Math.max(i, 0), last)
    steps.forEach((s, n) => (s.section.hidden = n !== index))
    list.querySelectorAll("button").forEach((b, n) => {
      b.toggleAttribute("aria-current", n === index)
      if (n === index) b.classList.add("seen")
    })
    panel.replaceChildren()
    if (index === last) {
      scene.try(stage, panel)
      markSeen(slug)
    } else scene.show(stage, scene.steps[index])
    button("prev").disabled = index === 0
    button("next").textContent = index === last ? "เริ่มใหม่" : index === last - 1 ? "ลองปรับเอง" : "ถัดไป"
    // ภาพค้างอยู่บนจอเสมอ จึงเลื่อนกลับให้ข้อความของขั้นใหม่ไม่ถูกภาพบัง
    if (updateUrl && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start" })
    if (updateUrl) history.replaceState(history.state, "", "#" + encodeURIComponent(steps[index].id))
  }
  function stop() {
    clearInterval(timer)
    timer = null
    button("auto").textContent = "เล่น"
  }
  function auto() {
    if (timer) return stop()
    if (index === last) go(0)
    button("auto").textContent = "หยุด"
    timer = setInterval(() => {
      go(index + 1)
      if (index === last) stop()
    }, 4200)
  }
  const next = () => { stop(); go(index === last ? 0 : index + 1) }
  const prev = () => { stop(); go(index - 1) }
  button("next").onclick = next
  button("prev").onclick = prev
  button("auto").onclick = auto

  const fromHash = () => steps.findIndex((s) => s.id === decodeURIComponent(location.hash.slice(1)))
  go(Math.max(fromHash(), 0), false)
  current = { next, prev, auto, stop, replay: () => go(index), sync: () => fromHash() >= 0 && go(fromHash(), false) }
}

// ---------- หน้าแรก: เส้นทางเรียนคือรายการแบบมีลำดับ (1. 2. 3.) ----------
async function mountHome(article) {
  const seen = loadSeen()
  const index = await fetchData
  if (!article.isConnected || article.querySelector(".hero")) return
  const items = [...article.querySelectorAll("ol > li")].map((li) => {
    const a = li.querySelector("a.internal")
    if (!a) return null
    const slug = slugOf(new URL(a.href).pathname)
    const entry = Object.entries(index).find(([k]) => k.toLowerCase() === slug)?.[1]
    const isLesson = !!entry?.tags?.includes("บทเรียน")
    li.classList.add("path-item")
    li.classList.toggle("done", !!seen[slug])
    const kind = document.createElement("small")
    kind.className = isLesson ? "badge primary" : "badge"
    kind.textContent = isLesson ? "กดลองได้" : "โน้ต"
    li.append(kind)
    return { a, slug, isLesson }
  }).filter(Boolean)
  if (!items.length) return

  const nextUp = items.find((i) => !seen[i.slug]) ?? items[0]
  const hero = document.createElement("div")
  hero.className = "hero"
  hero.innerHTML = '<div class="stage"></div><div class="hero-text"><b></b><a class="internal"></a></div>'
  showTeam(hero.querySelector(".stage"), { memory: 3, test: "ok", move: ["haiku", "sonnet"] })
  hero.querySelector("b").textContent = nextUp.a.textContent
  const link = hero.querySelector("a")
  link.href = nextUp.a.href
  link.textContent = Object.keys(seen).length ? "เรียนต่อ" : "เริ่มเลย"
  article.prepend(hero)

  const done = items.filter((i) => seen[i.slug]).length
  if (done) {
    const p = document.createElement("p")
    p.className = "progress"
    p.textContent = `ผ่านแล้ว ${done} จาก ${items.length} เรื่อง `
    const reset = document.createElement("button")
    reset.type = "button"
    reset.textContent = "ล้างความคืบหน้า"
    reset.onclick = () => {
      saveSeen({})
      article.querySelectorAll(".hero, .progress, .path-item > small").forEach((e) => e.remove())
      mountHome(article)
    }
    p.append(reset)
    hero.after(p)
  }
}

// ---------- ปุ่มสุ่มอ่านโน้ตใน footer ----------
async function mountRandom() {
  const link = document.querySelector(".foot-random")
  if (!link) return
  const here = slugOf(location.pathname)
  const notes = Object.keys(await fetchData).filter((k) => /^notes\/(?!index$)/.test(k) && k.toLowerCase() !== here)
  if (notes.length) link.href = BASE + encodeURI(notes[Math.floor(Math.random() * notes.length)])
}

// ---------- เริ่มทำงานทุกครั้งที่เปลี่ยนหน้า ----------
function mount() {
  mountRandom()
  const article = document.querySelector(".center article")
  if (!article || article.dataset.mounted) return
  article.dataset.mounted = "1"
  current?.stop()
  current = null
  const name = [...article.classList].find((c) => c.startsWith("scene-"))?.slice(6)
  if (SCENES[name]) mountLesson(article, SCENES[name])
  else if (article.classList.contains("home")) mountHome(article)
  else markSeen(slugOf(location.pathname))
}
document.addEventListener("nav", mount)
addEventListener("hashchange", () => current?.sync())
document.addEventListener("keydown", (e) => {
  if (!current || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, textarea")) return
  const action = { ArrowRight: "next", ArrowLeft: "prev", KeyR: "replay", KeyP: "auto" }[e.code]
  if (action) current[action]()
})
mount()
