---
title: ตั้งค่า Entra ID ให้ MCP server (Set up Entra ID for an MCP server)
aliases: [notes/ตั้งค่า Entra ID ให้ MCP server]
tags: [mcp, entra-id, oauth]
---

ค่าที่ต้องตั้งเพื่อให้ Entra ID ออก token ให้ MCP endpoint พร้อมโค้ด client ที่ใช้ PKCE ดูภาพรวมทีละขั้นได้ที่ [[MCP login with Entra ID]]

ข้อมูลตามเอกสาร ณ ธันวาคม 2026 อ้างอิงสเปก MCP ฉบับ 2026-07-28

## ใครเป็นใคร

| บทบาทใน OAuth | ในระบบนี้ |
| --- | --- |
| Authorization server | Entra ID |
| Resource server | MCP server ของคุณ |
| Client | แอปที่เรียก MCP เช่น VS Code หรือ Claude |
| Resource owner | ผู้ใช้ที่ล็อกอิน |

## ลงทะเบียน MCP server

ทำใน Microsoft Entra admin center

1. สร้าง app registration สำหรับ MCP server
2. ใน manifest ตั้ง `requestedAccessTokenVersion` เป็น `2`
3. ที่ **Expose an API** ตั้ง Application ID URI เป็นที่อยู่ endpoint เช่น `https://mcp.contoso.com/mcp` ต้องมี path และห้ามลงท้ายด้วย `/`
4. เพิ่ม scope เช่น `mcp.access` แล้วเลือกว่าใครให้ความยินยอมได้
5. จด tenant ID และ client ID ของแอปนี้ไว้ใช้ตรวจ token

จากนั้นให้ server ตอบ 401 และเปิดเอกสาร `/.well-known/oauth-protected-resource` ตามตัวอย่างในบทเรียน

## ให้ Entra ID รู้จัก client

| วิธี | ใช้กับ Entra ID | เหมาะกับ |
| --- | --- | --- |
| ลงทะเบียนล่วงหน้า | ได้ | องค์กรที่รู้ว่าใช้ client ตัวไหน |
| Client ID Metadata Document (CIMD) | ได้ แต่เป็น public preview | client ที่ไม่เคยรู้จักกันมาก่อน |
| Dynamic Client Registration (DCR) | ไม่มี endpoint ให้ | client รุ่นเก่า และ MCP เลิกแนะนำแล้ว |

> [!warning] CIMD ยังไม่ควรใช้กับงานจริง
> Microsoft ระบุว่ายังไม่มี SLA และไม่แนะนำสำหรับ production ผู้ดูแล tenant อาจต้องอนุมัติ client ก่อนด้วย

## จุดที่ Entra ID กับ MCP ไม่ตรงกัน

**client หยุดเพราะไม่พบ PKCE**  
metadata ของที่อยู่ `/v2.0` ไม่ประกาศ `code_challenge_methods_supported` แม้ Entra ID จะรองรับ PKCE client ที่ทำตามสเปกเคร่งครัดจึงไม่ไปต่อ ที่อยู่ `/oauth21/2026-08` ประกาศไว้แล้ว แต่ Microsoft อธิบายที่อยู่นี้ไว้สำหรับ CIMD ซึ่งยังเป็น preview ถ้าจะใช้ `/v2.0` ให้ทดสอบกับ client ตัวจริงก่อน

**ขึ้น `AADSTS9010010` ก่อนเห็นหน้าล็อกอิน**  
`resource` กับ `scope` ไม่ได้ชี้ไปที่แอปเดียวกัน มักเพราะประกาศ scope ชื่อสั้น ให้ใช้ชื่อเต็ม คือ Application ID URI ตามด้วยชื่อ scope

**server ปฏิเสธ token ที่ถูกต้อง**  
token แบบ v2 มี `aud` เป็น client ID ของ MCP server ไม่ใช่ URL ให้เทียบกับ client ID

**ตรวจสิทธิ์ไม่ผ่าน**  
ตอนขอใช้ scope ชื่อเต็ม แต่ `scp` ใน token เป็นชื่อสั้น ให้เทียบกับ `mcp.access` โดยตัวพิมพ์เล็กใหญ่ต้องตรงกัน

## server ต้องตรวจอะไร

ใช้ไลบรารีที่รองรับ เช่น `Microsoft.Identity.Web` อย่าเขียนตัวตรวจ token เอง

| ค่า | ต้องเป็น |
| --- | --- |
| ลายเซ็น | ตรงกับกุญแจที่ Entra ID ประกาศ |
| `iss` | `https://login.microsoftonline.com/<tenant-id>/v2.0` |
| `aud` | client ID ของ MCP server |
| `exp` | ยังไม่หมดอายุ |
| `scp` | มี `mcp.access` |

- ไม่มี token หรือ token ใช้ไม่ได้ ตอบ **401**
- token ถูกต้องแต่สิทธิ์ไม่พอ ตอบ **403**
- ห้ามส่ง token ที่ได้รับต่อไปให้ API อื่น ถ้าต้องเรียก API ปลายทาง ให้ขอ token ใหม่สำหรับ API นั้น
- ห้ามใช้ `email` หรือ `preferred_username` ตัดสินสิทธิ์ เพราะเปลี่ยนได้ ให้ใช้ `tid` คู่กับ `oid`

## โค้ด client ที่ใช้ PKCE

ตัวอย่างสำหรับ Node.js 22 ขึ้นไป ไม่ต้องลงแพ็กเกจเพิ่ม แก้ค่าคงที่ด้านบนให้เป็นของคุณ งานจริงควรใช้ MCP SDK หรือ MSAL ซึ่งจัดการการเก็บและต่ออายุ token ให้

`CLIENT_ID` ในตัวอย่างเป็นแบบ CIMD และ redirect URI ต้องตรงกับที่ลงทะเบียนไว้

```js title="mcp-pkce-client.mjs"
import { createHash, randomBytes } from "node:crypto"
import { createServer } from "node:http"

const MCP_URL = "https://mcp.contoso.com/mcp"
const AUTH_SERVER = "https://login.microsoftonline.com/<tenant-id>/oauth21/2026-08"
const CLIENT_ID = "https://client.contoso.com/oauth/client-metadata.json"
const SCOPE = "https://mcp.contoso.com/mcp/mcp.access"
const REDIRECT_URI = "http://localhost:3000/callback"

// 1. อ่านข้อมูลของ AS และเช็กว่ารองรับ PKCE
const as = await (await fetch(`${AUTH_SERVER}/.well-known/openid-configuration`)).json()
if (as.issuer !== AUTH_SERVER) throw new Error("issuer ไม่ตรงกับ AS ที่เลือก")
if (!as.code_challenge_methods_supported?.includes("S256")) throw new Error("AS ไม่ประกาศว่ารองรับ PKCE")

// 2. สร้าง verifier, challenge และ state ใหม่ทุกครั้งที่ล็อกอิน
const verifier = randomBytes(32).toString("base64url")
const challenge = createHash("sha256").update(verifier).digest("base64url")
const state = randomBytes(16).toString("base64url")

// 3. ให้ผู้ใช้ล็อกอินในเบราว์เซอร์ แล้วรอรับ code
const login = new URL(as.authorization_endpoint)
login.search = new URLSearchParams({
  response_type: "code",
  client_id: CLIENT_ID,
  redirect_uri: REDIRECT_URI,
  scope: SCOPE,
  resource: MCP_URL,
  code_challenge: challenge,
  code_challenge_method: "S256",
  state,
})
console.log("เปิดลิงก์นี้เพื่อล็อกอิน:\n" + login)

const reply = await new Promise((resolve) => {
  const server = createServer((req, res) => {
    const url = new URL(req.url, REDIRECT_URI)
    if (url.pathname !== "/callback") return res.writeHead(404).end()
    res.end("Done. You can close this tab.")
    server.close()
    resolve(url.searchParams)
  }).listen(3000, "localhost")
})
if (reply.get("state") !== state) throw new Error("state ไม่ตรง หยุดทันที")
const iss = reply.get("iss")
if (iss ? iss !== as.issuer : as.authorization_response_iss_parameter_supported) throw new Error("iss ไม่ตรง หยุดทันที")
if (!reply.get("code")) throw new Error(`ล็อกอินไม่สำเร็จ: ${reply.get("error")}`)

// 4. แลก code เป็น token โดยแสดง verifier ตัวจริง
const tokenResponse = await fetch(as.token_endpoint, {
  method: "POST",
  body: new URLSearchParams({
    grant_type: "authorization_code",
    client_id: CLIENT_ID,
    code: reply.get("code"),
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
    scope: SCOPE,
    resource: MCP_URL,
  }),
})
const token = await tokenResponse.json()
if (!tokenResponse.ok) throw new Error(`แลก token ไม่สำเร็จ: ${token.error}`)

// 5. เรียก MCP server พร้อม token
const version = "2026-07-28"
const response = await fetch(MCP_URL, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token.access_token}`,
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": version,
    "Mcp-Method": "tools/list",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/list",
    params: {
      _meta: {
        "io.modelcontextprotocol/protocolVersion": version,
        "io.modelcontextprotocol/clientInfo": { name: "pkce-example", version: "1.0.0" },
        "io.modelcontextprotocol/clientCapabilities": {},
      },
    },
  }),
})
console.log(response.status, await response.text())
```

## ก่อนใช้จริง

- [ ] เรียกโดยไม่มี token แล้วได้ 401 พร้อม `resource_metadata`
- [ ] ใช้ token ของ API อื่นแล้วถูกปฏิเสธ
- [ ] ใช้ token ที่ไม่มี `mcp.access` แล้วได้ 403
- [ ] log ไม่มี token, code หรือ verifier

ที่มา: [[MCP and Entra ID docs]]
