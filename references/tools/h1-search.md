# h1-search — HackerOne 披露案例检索

> 用途：Phase 4 查案例 / 找打法，或 Phase 5 查重时，按关键词查 `references/h1-reports/`（by-weakness 文件 + raw/index.json）。
> 脚本：`references/tools/h1-search.mjs`（零依赖，Node ≥ 18）。

## 用法

```bash
node references/tools/h1-search.mjs "coupon" --limit 10
node references/tools/h1-search.mjs "IDOR" --level critical --limit 20
node references/tools/h1-search.mjs "account takeover" --file
```

参数：

- `keyword`：标题 / CWE / 团队名里的关键词（不区分大小写）
- `--limit N`：默认 10
- `--level high|critical`：按 severity 过滤
- `--file`：同时列出 by-weakness/ 下命中关键词的文件与行号
- `--json`：输出 JSON 数组

输出：`[Critical] <title> — <url> — <team> — <date>`。

## 注意

- 引用案例必须带 report URL（反幻觉约束 2），本工具的输出可直接引用。
- 搜索只读本地索引文件，不发网络请求。
