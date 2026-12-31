// เปลี่ยนโน้ตที่มี cssclasses "lesson" และ "scene-<ชื่อ>" ให้เป็นบทเรียนแบบภาพเคลื่อนไหว
// ข้อความของแต่ละขั้นมาจากหัวข้อ ## ในไฟล์ Markdown ไฟล์นี้มีเฉพาะภาพและส่วนที่กดลองได้
// ถ้า JavaScript ไม่ทำงาน ผู้อ่านยังอ่านโน้ตเต็มๆ ได้ตามปกติ

const BASE = new URL("../../", import.meta.url).pathname
const still = matchMedia("(prefers-reduced-motion: reduce)").matches
const eyes = (x, y, g = 8, r = 2.6) =>
  `<circle cx="${x - g}" cy="${y}" r="${r}" fill="#13201b"/><circle cx="${x + g}" cy="${y}" r="${r}" fill="#13201b"/>`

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
    `<g opacity="${off[k] ? 0.18 : on.length && !on.includes(k) ? 0.5 : 1}">${inner}</g>`
  const line = (a, b) => {
    if (off[a] || off[b]) return ""
    const hit = s.move?.includes(a) && s.move.includes(b)
    return `<line x1="${AT[a][0]}" y1="${AT[a][1]}" x2="${AT[b][0]}" y2="${AT[b][1]}" stroke="${hit ? "#ffd75e" : "#ffffff40"}" stroke-width="${hit ? 5 : 3}" stroke-linecap="round"/>`
  }
  const lamp = { ok: "#ffd75e", bad: "#ff7d4a" }[s.test] ?? "#ffffff55"
  const lampMark = {
    ok: '<path d="M327.5 252l3 3.5 6-6.5" stroke="#13201b" stroke-width="2.5" fill="none"/>',
    bad: '<path d="M328.5 248.5l7 7m0-7l-7 7" stroke="#13201b" stroke-width="2.5"/>',
  }[s.test] ?? ""
  const filesLabel = { ok: "เทสต์ผ่าน", bad: "เทสต์ไม่ผ่าน" }[s.test] ?? "ไฟล์งาน"
  const helpers = [[278, 98], [304, 84], [330, 98]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#ffd75e"/><path d="M${x - 14} ${y + 5}a15 15 0 0 0 28 0z" fill="#e6b93a"/>${eyes(x, y - 2, 5, 2)}`)
    .join("")
  const pages = ["#cfe0d8", "#e3eee9", "#fff"]
    .map((c, i) => `<path d="M${280 + i * 7} ${232 - i * 7}h24l10 10v30h-34z" fill="${c}"/>`)
    .join("")
  const memory = Array.from({ length: 8 }, (_, i) =>
    `<rect x="${133 + i * 12}" y="238" width="9" height="16" rx="2" fill="${i < s.memory ? (s.memory > 6 ? "#ff7d4a" : "#fff") : "#ffffff2e"}"/>`).join("")
  return `<svg viewBox="0 0 360 310" role="img" aria-label="แผนภาพการส่งงานระหว่างคุณ Sonnet Haiku และ Opus">
${line("you", "sonnet")}${line("sonnet", "opus")}${line("sonnet", "haiku")}${line("sonnet", "files")}${line("haiku", "files")}
${group("you", `<path d="M26 204q0-30 30-30t30 30z" fill="#bfe3d3"/><circle cx="56" cy="160" r="17" fill="#f4d3b8"/><path d="M39 158q2-18 18-18t16 16q-16 2-22-7-3 8-12 9z" fill="#4a2f22"/>${eyes(57, 163, 6, 2)}<text x="56" y="224">คุณ</text>`)}
${group("sonnet", `<rect x="146" y="142" width="68" height="62" rx="18" fill="#9be0c4"/><path d="M146 184h68v2q0 18-18 18h-32q-18 0-18-18z" fill="#74c5a5"/>${eyes(180, 168, 12, 3.4)}<path d="M172 180q8 6 16 0" stroke="#13201b" stroke-width="2.5" fill="none" stroke-linecap="round"/><text x="180" y="224">Sonnet หัวหน้า</text>`)}
${group("opus", `<path d="M150 82q0-56 30-56t30 56z" fill="#f7efd9"/><path d="M190 28q20 8 20 54h-14q4-34-6-54z" fill="#dccfaa"/><circle cx="170" cy="56" r="9" fill="none" stroke="#13201b" stroke-width="2"/><circle cx="190" cy="56" r="9" fill="none" stroke="#13201b" stroke-width="2"/>${eyes(180, 56, 10)}<text x="180" y="16">Opus ที่ปรึกษา</text>`)}
${group("haiku", `${helpers}<text x="304" y="58">Haiku ผู้ช่วย</text>`)}
${group("files", `${pages}<path d="M300 232h18M300 239h18M300 246h12" stroke="#7fa394" stroke-width="2"/><circle cx="332" cy="252" r="9" fill="${lamp}"/>${lampMark}<text x="304" y="288">${filesLabel}</text>`)}
${memory}<text x="180" y="272">ความจำที่ใช้ไป</text>
${s.move ? '<g class="packet"><rect x="-11" y="-14" width="22" height="28" rx="3" fill="#fff" stroke="#ff7d4a" stroke-width="3"/><path d="M-5-5h10M-5 1h10M-5 7h6" stroke="#ff7d4a" stroke-width="2"/></g>' : ""}</svg>`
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
    const fill = w ? "#ff7d4a" : line !== null && v >= line ? "#9be0c4" : "#fff"
    return `<circle cx="${cx}" cy="${cy}" r="13" fill="${fill}"/>` +
      (w ? `<path d="M${cx - 5} ${cy - 5}l10 10m0-10l-10 10" stroke="#13201b" stroke-width="3" stroke-linecap="round"/>`
         : `<circle cx="${cx}" cy="${cy}" r="3" fill="#13201b"/>`)
  }).join("")
  stage.innerHTML = `<svg viewBox="0 0 360 310" role="img" aria-label="จุดคำถามเรียงตามความมั่นใจ พร้อมเส้นแบ่ง">
${line === null
    ? `<text x="180" y="30">คำถาม ${QUESTIONS.length} ข้อ</text>`
    : `<rect x="${x(line)}" y="54" width="${360 - x(line)}" height="180" fill="#ffffff1f"/><line x1="${x(line)}" x2="${x(line)}" y1="46" y2="240" stroke="#ffd75e" stroke-width="5" stroke-linecap="round"/><text x="12" y="30" text-anchor="start">ส่งให้โมเดลหลัก</text><text x="348" y="30" text-anchor="end">โค้ดทำต่อเอง</text>`}
${dots}<line x1="30" x2="330" y1="254" y2="254" stroke="#ffffff70" stroke-width="3" stroke-linecap="round"/><text x="24" y="280" text-anchor="start">ไม่แน่ใจ</text><text x="336" y="280" text-anchor="end">มั่นใจมาก</text></svg>`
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
  const group = (k, inner) => `<g opacity="${on.length && !on.includes(k) ? 0.45 : 1}">${inner}</g>`
  const line = (a, b) => {
    const hit = s.move?.includes(a) && s.move.includes(b)
    return `<line x1="${AUTH_AT[a][0]}" y1="${AUTH_AT[a][1]}" x2="${AUTH_AT[b][0]}" y2="${AUTH_AT[b][1]}" stroke="${hit ? "#ffd75e" : "#ffffff40"}" stroke-width="${hit ? 5 : 3}" stroke-linecap="round"/>`
  }
  const tag = (x, y, text, fill) => {
    const w = text.length * 7.6 + 16
    return `<rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="12" fill="${fill}"/><text class="dark" x="${x}" y="${y + 5}">${text}</text>`
  }
  const mark = (x, y, ok) =>
    `<circle cx="${x}" cy="${y}" r="12" fill="${ok ? "#ffd75e" : "#ff7d4a"}"/><path d="${ok ? `M${x - 6} ${y}l4 5 8-9` : `M${x - 5} ${y - 5}l10 10m0-10l-10 10`}" stroke="#13201b" stroke-width="3" fill="none" stroke-linecap="round"/>`
  return `<svg viewBox="0 0 360 310" role="img" aria-label="แผนภาพการล็อกอินระหว่างผู้ใช้ MCP client Entra ID และ MCP server">
${line("client", "server")}${line("client", "entra")}${line("user", "entra")}<path d="M62 116v50" stroke="#ffffff40" stroke-width="3" stroke-linecap="round"/>${s.thief ? line("thief", "entra") : ""}
${group("user", `<path d="M34 90q0-28 28-28t28 28z" fill="#bfe3d3"/><circle cx="62" cy="48" r="16" fill="#f4d3b8"/><path d="M46 46q2-17 17-17t15 15q-15 2-21-7-3 8-11 9z" fill="#4a2f22"/>${eyes(63, 51, 6, 2)}<text x="62" y="108">ผู้ใช้</text>`)}
${group("client", `<rect x="28" y="172" width="68" height="46" rx="7" fill="#9be0c4"/><rect x="34" y="178" width="56" height="34" rx="3" fill="#13352a"/><path d="M41 188l7 6-7 6M53 201h12" stroke="#9be0c4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20 218h84l-6 9H26z" fill="#74c5a5"/><text x="62" y="246">MCP client</text>`)}
${group("entra", `<path d="M294 36l32 11v26q0 27-32 39-32-12-32-39V47z" fill="#7db8ff"/><path d="M294 36l32 11v26q0 27-32 39z" fill="#5a98e6"/><circle cx="294" cy="68" r="9" fill="#fff"/><path d="M290 72h8l3 18h-14z" fill="#fff"/><text x="294" y="22">Entra ID</text>`)}
${group("server", `${[182, 206, 230].map((y) => `<rect x="260" y="${y}" width="68" height="20" rx="5" fill="#f7efd9"/><path d="M310 ${y}h13q5 0 5 5v10q0 5-5 5h-13z" fill="#dccfaa"/><circle cx="271" cy="${y + 10}" r="3.5" fill="#0b6b4f"/><path d="M280 ${y + 10}h22" stroke="#b9ab84" stroke-width="3" stroke-linecap="round"/>`).join("")}<text x="294" y="270">MCP server</text>`)}
${s.thief ? `<path d="M154 66q0-24 24-24t24 24z" fill="#3b4642"/><circle cx="178" cy="30" r="15" fill="#f4d3b8"/><rect x="162" y="22" width="32" height="12" rx="6" fill="#13201b"/><circle cx="172" cy="28" r="2.5" fill="#fff"/><circle cx="184" cy="28" r="2.5" fill="#fff"/><text x="178" y="84">คนร้าย</text>` : ""}
${s.verifier ? tag(62, 268, "verifier", "#ffd75e") : ""}${s.challenge ? tag(294, 126, "challenge", "#ffd75e") : ""}
${s.entra === undefined ? "" : mark(330, 44, s.entra)}${s.server === undefined ? "" : mark(334, 180, s.server)}
${s.move ? `<g class="packet">${tag(0, 0, s.label, "#fff")}</g>` : ""}</svg>`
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

// ---------- เริ่มทำงานทุกครั้งที่เปลี่ยนหน้า ----------
function mount() {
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
