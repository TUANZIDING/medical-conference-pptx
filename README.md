# Medical Conference PPTX

面向医学会议、继续教育、科普演讲和学术汇报的 Codex Skill。它用于审查、重构和验证可编辑的 PowerPoint，同时保护医学事实、科研逻辑、原始图片和参考文献。

> 公开源代码不等于放弃版权。本项目采用“非商业免费＋商业授权”的 source-available 模式。

![可编辑医学会议PPT起始模板](assets/template-preview.png)

## 为什么需要它

AI 生成的医学 PPT 经常出现以下问题：

- 文字被烘焙在整页图片里，无法编辑；
- 医学图片、标签和文本彼此遮挡；
- 字号、标题位置、颜色和图标风格不统一；
- 为了减少文字而误删医学限定条件；
- 把探索性机制写成临床结论或治疗建议；
- 参考文献在重排过程中丢失或被修改。

本 Skill 将“医学内容冻结、视觉审查、可编辑重建、逐页渲染和交付验证”整合为一套可复用流程。

## 核心能力

- 医学事实、数字、限定词、科研逻辑和参考文献保护。
- 16:9 医学会议设计系统。
- 白色/浅蓝背景、深蓝标题、青蓝辅助色、橙红风险强调。
- 原医学图片保留与无文字科学视觉重建。
- 所有标题、正文、数字、箭头、标签和引用保持可编辑。
- 整页截图、文字不可编辑、图文遮挡、小字号和信息过密检测。
- 对 GIF 叠放、中文字体缺失和研究边界进行专项检查。
- 自带 6 页可编辑 PowerPoint 起始模板。

## 代码在哪里

| 路径 | 作用 |
|---|---|
| [`SKILL.md`](SKILL.md) | Codex 执行医学PPT任务时使用的核心流程 |
| [`scripts/audit_editability.py`](scripts/audit_editability.py) | PPTX 可编辑性与结构风险审查代码 |
| [`scripts/build_starter_template.mjs`](scripts/build_starter_template.mjs) | 生成通用可编辑起始模板 |
| [`references/`](references) | 医学安全、设计系统、页面模式和验收标准 |
| [`assets/design-tokens.json`](assets/design-tokens.json) | 颜色、字号、边距与图片规范 |
| [`assets/medical-conference-starter.pptx`](assets/medical-conference-starter.pptx) | 可编辑 PowerPoint 起始模板 |

GitHub 的语言统计会将审查脚本识别为 Python，将模板生成器识别为 JavaScript。

## 安装

将仓库克隆到 Codex Skills 目录：

```bash
git clone https://github.com/TUANZIDING/medical-conference-pptx.git \
  ~/.codex/skills/medical-conference-pptx
```

重新打开 Codex 后，即可通过 `$medical-conference-pptx` 调用。

## 使用示例

```text
使用 $medical-conference-pptx 审查这份医学会议PPT。
先不要修改，逐页指出图片、字体、信息层级和可编辑性问题。
```

```text
使用 $medical-conference-pptx 根据审查报告重构PPT。
保留医学事实、原图片、科研逻辑和参考文献，
所有文字必须可编辑，最终输出新的PPTX。
```

## 独立运行审查脚本

脚本仅依赖 Python 标准库，不会修改原 PPTX：

```bash
python3 scripts/audit_editability.py input.pptx --output audit.md
```

与原始版本比较数字和参考文献：

```bash
python3 scripts/audit_editability.py final.pptx \
  --source original.pptx \
  --output audit.md
```

严格模式下，如果发现整页图片且缺少原生可编辑文字，会返回非零状态：

```bash
python3 scripts/audit_editability.py final.pptx --strict
```

结构检查不能替代人工医学审核或逐页视觉检查。

## 公开与商业边界

| 使用方式 | 默认许可 |
|---|---|
| 个人学习、研究、实验和非商业项目 | 免费 |
| 教育机构、公益组织、公共研究与公共卫生机构 | 按许可证允许使用 |
| 开源贡献、错误修复和非商业衍生 | 允许，但须保留许可与版权通知 |
| 收费制作PPT、企业内部生产使用 | 需要商业授权 |
| 集成到收费产品、SaaS或咨询服务 | 需要商业授权 |
| 客户专属模板、品牌资产和商业增强模块 | 不在公开核心仓库中提供 |

完整条款见 [`LICENSE.md`](LICENSE.md)，商业授权说明见 [`COMMERCIAL_LICENSE.md`](COMMERCIAL_LICENSE.md)。这是 source-available 模式，不应宣传为 OSI 意义上的“开源软件”。

## 商业化建议

公开仓库负责建立信任和提供可验证的基础能力；商业收入可以来自：

1. 医院、学会和医药企业品牌模板定制；
2. 医学内容结构化与会议级PPT交付；
3. 企业内部批量审查、模板库和工作流集成；
4. 私有部署、培训、维护和技术支持；
5. 不公开的高级版式、资产库和多智能体审核模块。

## 医学安全

- 不要向公开 Issue、Pull Request 或示例文件提交患者身份信息。
- 本项目不是医学诊断、治疗建议或人体研究审核工具。
- 自动检查不能替代临床专家、统计专家或法律专业人员的审核。

## License

Noncommercial use is available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Commercial use requires a separate written license.

Copyright © 2026 TUANZIDING. All rights reserved except as expressly licensed.
