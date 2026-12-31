// เปลี่ยนไอคอนแท็บเป็นโลโก้จาก quartz/static/logo เพราะ Quartz ใส่ให้แค่ icon.png
// ใช้: node scripts/icons.mjs <โฟลเดอร์เว็บ>
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const site = process.argv[2]
let count = 0
for (const name of readdirSync(site, { recursive: true }).filter((f) => f.endsWith(".html"))) {
  const file = join(site, name)
  const html = readFileSync(file, "utf8")
  const out = html.replace(/<link rel="icon" href="([^"]*)icon\.png"\/?>/, (_, dir) =>
    `<link rel="icon" href="${dir}logo/favicon.ico" sizes="32x32"/>` +
    `<link rel="icon" href="${dir}logo/favicon.svg" type="image/svg+xml"/>` +
    `<link rel="apple-touch-icon" href="${dir}logo/apple-touch-icon.png"/>`)
  if (out === html) continue
  writeFileSync(file, out)
  count++
}
if (!count) {
  console.error("ไม่พบไอคอนเดิมให้เปลี่ยน")
  process.exit(1)
}
console.log(`ใส่ไอคอนโลโก้ใน ${count} หน้า`)
