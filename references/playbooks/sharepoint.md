# SharePoint 公开站点

> 视角：黑盒。来源：2026-12 货讯通 `www.oocllogistics.com` 实测（on-prem SharePoint，2013/2016 风格公开官网）。
> 指纹：`/_layouts/15/init.js`、`/_catalogs/masterpage/`、`+ScriptResource.axd`、`WebResource.axd`、`__VIEWSTATE`、`__REQUESTDIGEST`、`MSOWebPartPage_*`、`/Pages/default.aspx`、`/Style Library/`。

## 1. 被动收集（只读）

1. `GET /` 或 `/Pages/default.aspx` → 200 时记录 title、版本线索（`_layouts/15` 表示 2013+）、`Server` 头。
2. 页面链接中的 JS：`common-config.min.js`、`common.min.js`、`root-redirect.min.js`、`header.min.js` → 看里面有没有 API 根、站点配置、真实内网/其他域名。
3. 常见公开 API（SP REST）：
   - `GET /_api/web`（Accept: application/json;odata=verbose）
   - `GET /_api/web/lists`、`/_api/web/lists/getbytitle('<list>')/items`
   - `POST /_api/contextinfo`（写操作方法，默认不测）
4. `GET /_layouts/15/viewlsts.aspx`、`/AllItems.aspx` → 是否存在匿名可读列表。

## 2. 判定

| 响应 | 判定 |
|---|---|
| `/_api/web` → 403/401 `Access Denied` | 正常（匿名无权限） |
| `/_api/web` → 200 JSON（`Title`、`Url`） | 匿名可读站点元数据（低危，记录） |
| 匿名可读业务列表（客户/供应商/邮件） | 严重信息泄露，≤5 条取样后停 |
| `/_vti_bin/`、`/_layouts/` 目录列出 | 信息泄露 |

## 3. 禁止/注意

- 不碰 `/_vti_bin/_vti_aut/author.dll` 一类写接口、不上传文件、不修改页面。
- 不枚举用户（`_api/web/siteusers` 若匿名可读，取 ≤5 条即停）。
- SharePoint 的 401 常带 `WWW-Authenticate`，属正常。

## 4. 低扰动

- 单 host ≤15 条/轮；间隔 ≥2.5s；不跑扫描器（SharePoint 扫描器易触发 WAF）。
