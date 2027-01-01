# 反弹Shell

_12 条工具命令_

> **环境说明（Windows Defender）**：把完整反弹 Shell 命令内联在本 Markdown 中会被本机 Windows Defender 识别为恶意软件并隔离。为保持技能可用，本文件只保留条目索引；完整命令、平台与语法解析统一从结构化数据 [raw/tools.json](../raw/tools.json) 读取（筛选 `category == "反弹Shell"` 的条目，查看其 `commands` 字段）。

## 条目索引

- `bash-reverse` — Bash反弹Shell（5 条）
- `python-reverse` — Python反弹Shell（3 条）
- `powershell-reverse` — PowerShell反弹Shell（3 条）
- `nc-reverse` — Netcat反弹Shell（4 条）
- `php-reverse` — PHP反弹Shell（4 条）
- `java-reverse` — Java反弹Shell（3 条）
- `perl-reverse` — Perl反弹Shell（2 条）
- `ruby-reverse` — Ruby反弹Shell（2 条）
- `nodejs-reverse` — Node.js反弹Shell（2 条）
- `groovy-reverse` — Groovy反弹Shell（2 条）
- `lua-reverse` — Lua反弹Shell（2 条）
- `awk-reverse` — AWK反弹Shell（2 条）

## 提取方式

```powershell
python -c "import json; d=json.load(open('references/payloader/raw/tools.json',encoding='utf-8')); print(json.dumps([x for x in d if x.get('category')=='反弹Shell'],ensure_ascii=False,indent=2))"
```
