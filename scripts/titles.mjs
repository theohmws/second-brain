// ลิงก์ [[ชื่อไฟล์]] ในโน้ตแสดงเป็นชื่อเรื่อง "ไทย (English)" และให้ลิงก์เก่ายังใช้ได้
// ใช้: node scripts/titles.mjs <โฟลเดอร์เว็บ> (รันจากรากของ repo)
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { basename, join } from "node:path"

const site = process.argv[2]
const index = JSON.parse(readFileSync(join(site, "static", "contentIndex.json"), "utf8"))
const pages = new Map(Object.entries(index).map(([slug, page]) => [slug.toLowerCase(), page]))

let links = 0
for (const file of readdirSync(site, { recursive: true }).filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(join(site, file), "utf8")
  const out = html.replace(/(<a [^>]*data-slug="([^"]+)"[^>]*>)([^<]+)(?=<)/g, (all, tag, slug, text) => {
    const page = pages.get(decodeURIComponent(slug).toLowerCase())
    if (!page?.filePath || text !== basename(page.filePath, ".md")) return all
    links++
    // หน้าแรกแสดงชื่อเต็ม ในประโยคแสดงเฉพาะชื่อไทยให้อ่านลื่น
    return tag + (file === "index.html" ? page.title : page.title.replace(/ \([^)]*\)$/, ""))
  })
  if (out !== html) writeFileSync(join(site, file), out)
}

// Quartz สร้างหน้าพาไปต่อเป็นตัวพิมพ์เล็กเท่านั้น จึงเพิ่มแบบตัวพิมพ์เดิมให้ลิงก์เก่าที่มีตัวพิมพ์ใหญ่
for (const page of pages.values()) {
  const source = join("content", page.filePath ?? "")
  const aliases = page.filePath && existsSync(source) && readFileSync(source, "utf8").match(/^aliases: \[(.+)\]$/m)?.[1]
  for (const alias of aliases ? aliases.split(",") : []) {
    const old = `${alias.trim().replaceAll(" ", "-")}.html`
    const lower = join(site, old.toLowerCase())
    if (!existsSync(join(site, old)) && existsSync(lower)) copyFileSync(lower, join(site, old))
  }
}
console.log(`แสดงชื่อเรื่องในลิงก์ ${links} จุด`)
