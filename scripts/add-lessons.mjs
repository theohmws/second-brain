// เพิ่มสคริปต์บทเรียนลงในทุกหน้าหลัง build เพราะ Quartz ไม่มีที่ตั้งค่าให้โหลดสคริปต์ของเราเอง
import { createHash } from "node:crypto"
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"

const site = process.argv[2]
const script = join(site, "static", "lessons", "lessons.js")
const version = createHash("sha256").update(readFileSync(script)).digest("hex").slice(0, 8)

let count = 0
for (const name of readdirSync(site, { recursive: true }).filter((f) => f.endsWith(".html"))) {
  const file = join(site, name)
  const html = readFileSync(file, "utf8")
  if (!html.includes("<article")) continue
  const src = relative(dirname(file), script).replaceAll("\\", "/")
  const url = src.startsWith(".") ? src : "./" + src
  writeFileSync(file, html.replace("</head>", `<script type="module" src="${url}?v=${version}" data-persist="true"></script></head>`))
  count++
}
if (!count) {
  console.error("ไม่พบหน้าโน้ตให้เพิ่มสคริปต์บทเรียน")
  process.exit(1)
}
console.log(`เพิ่มสคริปต์บทเรียนใน ${count} หน้า`)
