---
title: เอกสาร MCP และ Entra ID (MCP and Entra ID docs)
aliases: [sources/เอกสาร MCP และ Entra ID]
tags: [แหล่งข้อมูล, mcp, entra-id]
---

อ่านเมื่อธันวาคม 2026 ก่อนตั้งค่าจริงควรเช็กฉบับล่าสุด โดยเฉพาะส่วนที่ยังเป็น preview

## MCP

- [Authorization ฉบับ 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Client Registration](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration)
- [Security Considerations](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations) รวมข้อกำหนดเรื่อง PKCE

## Microsoft

- [Secure an MCP server with Entra ID](https://learn.microsoft.com/en-us/entra/agent-id/secure-mcp-server-with-entra-id)
- [Configure a client to use CIMD](https://learn.microsoft.com/en-us/entra/agent-id/configure-client-id-metadata-document)
- [Manage CIMD clients](https://learn.microsoft.com/en-us/entra/agent-id/manage-client-id-metadata-document-clients)
- [Authorization code flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow)
- [Validate claims](https://learn.microsoft.com/en-us/entra/identity-platform/claims-validation)
- [MCP บน App Service กับ VS Code](https://learn.microsoft.com/en-us/azure/app-service/configure-authentication-mcp-server-vscode)

## อื่นๆ

- [รายงาน AADSTS9010010 และวิธีแก้](https://github.com/anthropics/claude-ai-mcp/issues/977) เป็นรายงานจากผู้ใช้ ไม่ใช่เอกสารของ Microsoft

ใช้อ้างอิงใน [[MCP login with Entra ID]] และ [[Set up Entra ID for an MCP server]]
