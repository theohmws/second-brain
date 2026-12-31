---
title: MCP ล็อกอินผ่าน Entra ID (MCP login with Entra ID)
aliases: [notes/MCP ล็อกอินผ่าน Entra ID]
tags: [บทเรียน, mcp, entra-id, oauth]
cssclasses: [lesson, scene-entra-mcp-pkce]
enableToc: false
---

MCP server ที่เปิดผ่าน HTTP ไม่ต้องทำระบบล็อกอินเอง ให้ Entra ID เป็น authorization server (AS) ที่ยืนยันตัวผู้ใช้และออก token ตัวอย่างนี้ใช้ authorization code flow กับ PKCE ชื่อ server และรหัสเป็นค่าสมมติ

## เรียกโดยยังไม่มี token

client ลองเรียก MCP endpoint ก่อน server ตอบ 401 พร้อมบอกว่าอ่านข้อมูลการล็อกอินได้ที่ไหน และต้องขอ scope อะไร

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer
  resource_metadata="https://mcp.contoso.com/.well-known/oauth-protected-resource",
  scope="https://mcp.contoso.com/mcp/mcp.access"
```

## server บอกว่าใครออก token

client เปิดเอกสารนั้น เรียกว่า protected resource metadata ช่อง `authorization_servers` ชี้ไปที่ Entra ID

```json
{
  "resource": "https://mcp.contoso.com/mcp",
  "authorization_servers": [
    "https://login.microsoftonline.com/<tenant-id>/oauth21/2026-08"
  ],
  "scopes_supported": ["https://mcp.contoso.com/mcp/mcp.access"]
}
```

## อ่านข้อมูลของ Entra ID

client ต่อท้ายที่อยู่ของ AS ด้วย `/.well-known/openid-configuration` เพื่อหา endpoint สำหรับล็อกอินและแลก token แล้วเช็กว่ารองรับ PKCE แบบ `S256` ถ้าไม่ได้ประกาศไว้ สเปก MCP ให้หยุดทันที

```json
{
  "authorization_endpoint": ".../oauth21/2026-08/authorize",
  "token_endpoint": ".../oauth21/2026-08/token",
  "code_challenge_methods_supported": ["plain", "S256"]
}
```

## สร้างกุญแจคู่ของ PKCE

client สุ่ม `verifier` เก็บไว้กับตัว แล้วแฮชเป็น `challenge` คนที่เห็น challenge คำนวณย้อนกลับเป็น verifier ไม่ได้

```text
verifier  = dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
challenge = BASE64URL(SHA256(verifier))
          = E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
```

## พาผู้ใช้ไปล็อกอิน

client เปิดเบราว์เซอร์ไปที่ Entra ID พร้อม challenge ผู้ใช้ล็อกอินและยินยอมที่หน้าของ Microsoft client จึงไม่เห็นรหัสผ่านเลย

```text
GET .../authorize
  ?response_type=code
  &client_id=<client-id>
  &redirect_uri=http://localhost:3000/callback
  &scope=https://mcp.contoso.com/mcp/mcp.access
  &resource=https://mcp.contoso.com/mcp
  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
  &code_challenge_method=S256
  &state=<ค่าสุ่ม>
```

## ได้ code กลับมา

Entra ID จำ challenge ไว้ แล้วส่งเบราว์เซอร์กลับมาที่ client พร้อม `code` ซึ่งมีอายุราว 1 นาที client ต้องเช็กว่า `state` ตรงกับที่ส่งไป และ `iss` ตรงกับ AS ที่เลือกไว้

```text
http://localhost:3000/callback?code=<code>&state=<ค่าเดิม>&iss=<AS>
```

## แลก code ด้วย verifier

client ส่ง code พร้อม verifier ตัวจริง Entra ID แฮช verifier แล้วเทียบกับ challenge ที่จำไว้ ตรงกันจึงออก token

```text
POST .../token
grant_type=authorization_code
&client_id=<client-id>
&code=<code>
&redirect_uri=http://localhost:3000/callback
&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
&resource=https://mcp.contoso.com/mcp
```

## เรียก MCP พร้อม token

client แนบ token ทุกครั้งที่เรียก server ตรวจลายเซ็น ผู้ออก (`iss`) ผู้รับ (`aud`) วันหมดอายุ และสิทธิ์ (`scp`) ก่อนให้ใช้ tool

```http
POST /mcp HTTP/1.1
Host: mcp.contoso.com
Authorization: Bearer <access-token>
```

## ลองปรับเอง

ปิด PKCE แล้วเปิดคนร้าย หรือทำให้ token ผิดฝั่ง แล้วดูว่าด่านไหนกันไว้ได้

---

พร้อมทำจริงแล้วไปต่อที่ [[Set up Entra ID for an MCP server]] ซึ่งมีค่าที่ต้องกรอก โค้ด client และจุดที่มักพลาด

ที่มา: [[MCP and Entra ID docs]]
