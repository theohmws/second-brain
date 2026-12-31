---
title: ผู้ช่วยย่อย (Subagent)
tags: [แนวคิด, claude-code]
---

ผู้ช่วยที่รับงานย่อยไปทำในบริบทของตัวเอง แล้วส่งกลับมาเฉพาะผลสรุป บทสนทนาหลักจึงไม่รก

ใน Claude Code กำหนดด้วยไฟล์ Markdown ในโฟลเดอร์ `.claude/agents/`

```markdown title=".claude/agents/searcher.md"
---
name: searcher
description: ค้นหาไฟล์และโค้ดที่เกี่ยวข้อง
model: haiku
---

ค้นหาแล้วตอบเป็นรายชื่อไฟล์พร้อมเหตุผลสั้นๆ
```

ต่างจาก [[What is a skill|skill]] ตรงที่ subagent เป็น "คนทำงาน" ส่วน skill เป็น "คู่มือ"

เลือกโมเดลให้ผู้ช่วยตามหลัก [[Split work by model]]
