# 国产报表 / 中间件专项（FineReport / OA / ERP）

> 视角：黑盒。先指纹、再入口、最后只读验证利用链；只碰 Phase 1 已确认 in-scope 的资产。

## 1. 一句话说清

国产报表（帆软 FineReport 等）与 OA/ERP（用友、金蝶、致远、泛微、通达、蓝凌、万户）是国产 SRC 的高频未授权面。
价值不在"多一个指纹"，而在 **通用入口 → 精确版本/密钥泄露 → 可证明的利用链**。
真实交付例：黑湖 `fine.blacklake.cn` 的 FineReport `/system/info` 未授权返回精确版本与前端 SM4 密钥（QTVA-2026-11499113，审核中）。

---

## 2. 高频入口点

### 2.1 帆软 FineReport（重点，通用性最高）

| 路径 | 用途 | 判读 |
|------|------|------|
| `/webroot/decision/system/info` | 系统信息（版本、加密配置） | 200 + JSON = 未授权泄露候选 |
| `/webroot/decision/login` | 决策平台登录页 | 200 证明站点存活，作为对照 |
| `/webroot/decision` | 决策平台根 | 通常 302 跳登录 |
| `/webroot/decision/system/status` | 状态接口 | 常 404，用作"非兜底页"对照 |

不同部署的 context path 可能是 `/webroot/decision`、`/decision` 或经反代改写；先确认实际前缀再拼路径，不爆破大字典。

### 2.2 其余国产 OA / ERP

先从 `references/dictionaries/chinese-srcfingerprints.md` 取指纹与默认路径（致远 OA、通达 OA、泛微、用友 NC、金蝶、蓝凌、万户等），命中指纹后再回到对应 playbook（文件上传 / RCE / 未授权）取证。**指纹 ≠ 漏洞**：识别出 OA 不代表可直接打 RCE。

---

## 3. 探测手法（以 FineReport 为样板）

以只读、单发、可复现为准，每类 URL 最多测有限次数：

```http
GET /webroot/decision/system/info HTTP/1.1
Host: TARGET
User-Agent: Mozilla/5.0
Accept: application/json, text/plain, */*
Connection: close
```

不带 Cookie、不带认证头；用干净会话复测 2 次确认稳定。

**判读要点**
- `200` 且响应体为 JSON：提取 `version` 等版本字段，以及配置里的密钥字段。
- **真敏感**：对称密钥（如 `frontSM4Key`）——可能用于前端加密/签名，需进一步确认用途。
- **假敏感**：RSA 公钥（如 `encryptionKey`）——本身就是公开值，不能按密钥泄露写。
- 仅"能看到版本/配置"时，先按信息泄露定级；只有证明可解密、可伪造或可进一步影响系统时才升级。

**同站四路径对照（防误判）**
1. `/webroot/decision` → 302
2. `/webroot/decision/login` → 200
3. `/webroot/decision/system/info` → 200 JSON
4. `/webroot/decision/system/status` → 404

四者行为不同，才能证明该接口不是 SPA 兜底页或统一错误页。

---

## 4. 从泄露到危害（利用链判定）

1. **确认密钥用途**：在登录页 JS bundle / source map 中搜该密钥字段名、加密函数名，确认它加密的是哪个字段（例如登录密码）。
2. **前端算法核对**：对照 JS 中的算法实现（如 SM4 的 mode、padding、key 编码），不要凭记忆假定。
3. **最小验证**：只用**自己注册的测试账号**复现加密/签名流程；不解析、不提交他人数据。
4. **判定结论**：
   - 只能读到版本与配置、无法证明进一步影响 → 信息泄露（低危，如实写）。
   - 能构造有效请求绕过认证/伪造会话/解密敏感数据 → 按实际危害升级，并附可复现 HTTP 证据。
5. **版本 → 公开漏洞**：拿到精确版本后按官方公告/公开 CVE 库核对；严禁在未核验适用性的情况下直接跑公开 EXP。

其余 OA/ERP 的利用链按命中的 playbook 走：文件上传 → `file-upload/00-index.md`；未授权/RCE → `rce/00-index.md`、`unauth-access.md`；信息泄露 → `info-disclosure.md`。

---

## 5. 绕过与边界

- 只测 in-scope 资产，不扫关联第三方、不批量扫全网 OA。
- 低扰动：请求间隔 ≥2.5s、单 host 每轮 ≤20 条、单接口样本 ≤5 条（项目专属规则更严时取更严）。
- 遇到 403/404/NXDOMAIN/超时/静态壳即停该域；WAF 或 429 时冷却。
- 不绕过认证去读取真实业务数据；证据以响应头/状态码/脱敏后的字段结构为主。

---

## 6. 真实案例指纹

- **FineReport 信息泄露**：`fine.blacklake.cn/webroot/decision/system/info` 未授权返回 200、约 1.8KB JSON，泄露精确版本与 `frontSM4Key`；报告时明确区分对称密钥（真敏感）与 RSA 公钥（假敏感）。
- 复用方式：任意疑似帆软站点，先确认 `/webroot/decision/login` 存在，再测 `/system/info` 并做同站对照。

---

## 7. 证据要点

- 完整保存 HTTP 请求与响应（方法、路径、Host、状态码、Content-Type、Content-Length、响应体关键字段）。
- 保存同站四路径对照结果与无认证复测记录。
- 报告中的密钥只展示前后少量字符，其余打码；原始包仅存本地证据目录。
- 定级用 CVSS 3.1/4.0 vector 并说明"读到什么、能证明什么"。

---

## 8. 不要做的事

- 不对生产报表/ERP 执行写操作、命令执行、上传或批量导出。
- 不把公钥、版本号、登录页当漏洞提交。
- 不把"接口返回 200"直接写成"已接管/已泄露大量数据"——没有证据就写待验证。
