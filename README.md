# สมองที่สอง

โน้ตอยู่ใน `content/` เป็นไฟล์ Markdown ทุกครั้งที่ push ขึ้น `main` GitHub Actions จะสร้างเว็บด้วย [Quartz](https://quartz.jzhao.xyz) แล้วเผยแพร่บน GitHub Pages

เว็บ: https://theohmws.github.io/second-brain/

## การค้นหาภาษาไทย

Quartz ค้นคำไทยกลางประโยคไม่ได้ `scripts/thai-search.mjs` แก้ให้หลัง build และผูกกับ Quartz 5.6.0 ที่กำหนดไว้ใน workflow

## เรื่องความเป็นส่วนตัว

เว็บบน GitHub Pages เปิดดูได้ทุกคน และถ้า repo เป็น public คนอื่นอ่านไฟล์ต้นฉบับทุกไฟล์ได้ด้วย แม้จะใส่ `draft: true` หรือรหัสผ่านไว้ อย่าเก็บเรื่องส่วนตัวใน repo แบบ public
