// ช่องค้นหาของ Quartz แยกคำด้วยช่องว่าง จึงหาคำไทยที่อยู่กลางประโยคไม่เจอ
// สคริปต์นี้แก้ไฟล์ค้นหาหลัง build ให้ตัดคำไทยก่อนทำดัชนี
// ใช้กับ Quartz 5.6.0 ถ้าเปลี่ยนเวอร์ชันแล้วหาจุดแก้ไม่เจอ build จะหยุดแทนที่จะเผยแพร่แบบค้นไทยไม่ได้
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const dir = join(process.argv[2], "static", "scripts")
const encoder =
  /(function \w+\((\w+)\)\{let \w+=\[\],\w+=new Set,\w+=\w+=>\{[^{}]*\};for\(let \w+ of \w+\()\2(\)\)\{)/g

const splitThai = (text) =>
  `${text}.replace(/[\\u0e00-\\u0e7f]+/g,s=>Array.from((globalThis.__thaiWords??=new Intl.Segmenter("th",{granularity:"word"})).segment(s),w=>w.segment).join(" "))`

let patched = 0
for (const name of readdirSync(dir).filter((f) => f.endsWith(".js"))) {
  const file = join(dir, name)
  const code = readFileSync(file, "utf8")
  const next = code.replace(encoder, (_, head, arg, tail) => {
    patched++
    return head + splitThai(arg) + tail
  })
  if (next !== code) writeFileSync(file, next)
}

if (patched !== 1) {
  console.error(`หาจุดแก้การค้นหาภาษาไทยเจอ ${patched} จุด (ควรเจอ 1)`)
  process.exit(1)
}
// ชื่อเรื่องเป็นภาษาอังกฤษ จึงใส่ชื่อไทยจาก aliases ลงในดัชนีด้วย เพื่อให้ค้นด้วยชื่อไทยเจอ
const indexFile = join(process.argv[2], "static", "contentIndex.json")
const index = JSON.parse(readFileSync(indexFile, "utf8"))
let named = 0
for (const page of Object.values(index)) {
  const file = join("content", page.filePath)
  const aliases = existsSync(file) && readFileSync(file, "utf8").match(/^aliases: \[(.+)\]$/m)?.[1]
  if (!aliases) continue
  page.content = `${aliases.replace(/[a-z]+\//g, "")} ${page.content}`
  named++
  // Quartz สร้างหน้าพาไปต่อเป็นตัวพิมพ์เล็กเท่านั้น จึงเพิ่มแบบตัวพิมพ์เดิมให้ลิงก์เก่าที่มีตัวพิมพ์ใหญ่
  for (const alias of aliases.split(",")) {
    const old = join(process.argv[2], `${alias.trim().replaceAll(" ", "-")}.html`)
    const lower = join(process.argv[2], `${alias.trim().replaceAll(" ", "-").toLowerCase()}.html`)
    if (!existsSync(old) && existsSync(lower)) copyFileSync(lower, old)
  }
}
writeFileSync(indexFile, JSON.stringify(index))
console.log(`เปิดการค้นหาภาษาไทยแล้ว และใส่ชื่อไทยให้ ${named} หน้า`)
