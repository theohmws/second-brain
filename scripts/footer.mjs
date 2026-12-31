// แทน footer ของ Quartz ด้วยของเราหลัง build เพราะปลั๊กอิน footer ใส่ได้แค่รายการลิงก์
// ปุ่มสุ่มอ่านทำงานจาก lessons.js ถ้า JavaScript ไม่ทำงานจะพาไปหน้ารวมโน้ต
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const site = process.argv[2]
const BASE = "/second-brain/"
const REPO = "https://github.com/theohmws/second-brain"
const page = (path, text) => {
  const file = join(site, path)
  if (!existsSync(file) && !existsSync(file + ".html")) throw new Error(`footer ลิงก์ไปหน้าที่ไม่มี: ${path}`)
  return `<li><a href="${BASE}${encodeURI(path)}">${text}</a></li>`
}

const footer = `<div class="foot-main">
<div class="foot-brand"><a class="foot-name" href="${BASE}">Second Brain</a>
<p>บันทึกสิ่งที่เรียนรู้ เปิดให้อ่านและค้นได้ ราคาและข้อจำกัดในโน้ตอาจเปลี่ยนไปหลังวันที่ระบุ</p>
<a class="foot-random" href="${BASE}notes/">สุ่มอ่านโน้ต</a></div>
<nav aria-label="ลิงก์ท้ายหน้า">
<ul><li class="foot-head">สำรวจ (Explore)</li>${page("notes/", "โน้ตทั้งหมด")}${page("tags/", "แท็ก")}${page("sources/", "แหล่งข้อมูล")}</ul>
<ul><li class="foot-head">เกี่ยวกับเว็บ (About)</li>${page("notes/how-to-write-notes-here", "วิธีจดโน้ต")}<li><a href="${BASE}index.xml" data-router-ignore>RSS</a></li><li><a href="${REPO}">ซอร์สบน GitHub</a></li></ul>
</nav></div>
<p class="foot-credit">สร้างด้วย <a href="https://quartz.jzhao.xyz/">Quartz</a> ดีไซน์ Tinysoy UI</p>`

let count = 0
for (const name of readdirSync(site, { recursive: true }).filter((f) => f.endsWith(".html"))) {
  const file = join(site, name)
  const html = readFileSync(file, "utf8")
  const next = html.replace(/(<footer[^>]*>).*?(<\/footer>)/s, (_, open, close) => open + footer + close)
  if (next === html) continue
  writeFileSync(file, next)
  count++
}
if (!count) {
  console.error("ไม่พบ footer ให้แทน")
  process.exit(1)
}
console.log(`เปลี่ยน footer ใน ${count} หน้า`)
