# 子域接管 / 云资源悬空（Subdomain Takeover）

> 视角：黑盒。国内 SRC 常见中危：子域 CNAME 指向一个已停止/未配置的第三方服务（S3、OSS、GitHub Pages、Azure、Firebase、Heroku、Shopify、Netlify…），任何人都能注册该资源。**证明到「悬空 + 可注册」即停手**，不实际注册/接管。
> 入口：CT 记录、被动 DNS、`dnsdict*.json`、响应头/前端里出现的域名。

## 1. 悬空指纹（CNAME 目标）

| 服务 | CNAME 目标特征 | 错误页特征 |
|---|---|---|
| AWS S3 | `*.s3.amazonaws.com` / `s3-*.amazonaws.com` | `NoSuchBucket` / `The specified bucket does not exist` |
| 阿里云 OSS | `*.oss-<region>.aliyuncs.com` | `NoSuchBucket` / `The bucket you access does not belong to you` |
| 腾讯云 COS | `*.cos.<region>.myqcloud.com` | `NoSuchBucket` / `The specified bucket does not exist` |
| GitHub Pages | `*.github.io` | `There isn't a GitHub Pages site here` |
| Azure | `*.azurewebsites.net` / `cloudapp.azure.com` / `trafficmanager.net` | `404 Web Site not found` / `Error 404` |
| Firebase Hosting | `*.firebaseapp.com` / `web.app` | `Site Not Found` |
| Heroku | `*.herokuapp.com` / `herokudns.com` | `No such app` |
| Shopify | `*.myshopify.com` | `Sorry, this shop is currently unavailable` |
| Netlify / Vercel / Cloudflare Pages | `*.netlify.app` / `*.vercel.app` / `*.pages.dev` | `Not found - Request ID` / `Deployment not found` |
| Ghost / Tumblr / WordPress / Zendesk 等 SaaS | 各自 CNAME 指纹 | `Domain not configured` 等 |

## 2. 流程（被动优先）

1. 从 CT / 被动 DNS / 字典结果里拿**已有子域清单**（不新爆破）
2. 逐个 `Resolve-DnsName <sub> -Type CNAME`（或 `dig +short CNAME`），**只解析**，得到指向
3. 命中上表任一目标 → `GET https://<sub>/`（只 1 次），看状态码 + 响应体是否服务默认错误页
4. 可选对照：`GET https://<cname-target>/` 确认同一错误页（该目标为第三方基础设施，只看响应、不扫、不写）
5. 记录：子域、CNAME 目标、HTTP 状态、错误页关键串、响应头 `Server`/`x-amz-*` 等

## 3. 判定

| 现象 | 判定 |
|---|---|
| CNAME 指向三方服务 + 该子域返回该服务的「未配置」错误页 | **中危候选**（可被第三方注册接管） |
| CNAME 目标本身已是正常业务站（200 正常内容） | 不报（已被占用） |
| 子域 404 但 CNAME 是空的/自有 IP | 不报（无第三方可注册点） |
| 子域无解析 | 不报（先看是否过期域名） |
| CNAME 悬空但子域本身还挂着自有 CDN 拦截 403/564 | 记录观察，通常按中危/低危取决于可利用面 |

**停手线**：证明到「CNAME 悬空 + 返回服务方未配置错误页」即可；**不注册**该 bucket/app/repo，不绑定域名，不生成任何会占用资源的请求。

## 4. 证据

- `Resolve-DnsName <sub> -Type CNAME` 输出截图（含时间）
- `GET https://<sub>/` 响应截图（状态码 + 错误页正文关键句）
- 该子域在资产表范围内（scope 截图）
- 若存在其他同族子域，只列 1 条样本，不枚举全部

## 5. 低扰动

- DNS 只解析，不爆破；每子域 1 条 HTTP GET；间隔 ≥2.5s；单 host ≤20 条/轮
- 不对第三方 CNAME 目标做任何扫描/写操作
- 发现 403/429 立即停该 host 并记冷却
