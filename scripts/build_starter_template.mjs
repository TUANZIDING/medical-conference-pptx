import fs from "node:fs/promises";
import path from "node:path";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const W = 1280;
const H = 720;
const FONT = "Hiragino Sans GB";
const C = {
  white: "#FFFFFF",
  pale: "#F3F8FB",
  navy: "#0B3F63",
  cyan: "#12A9BF",
  orange: "#E85B35",
  green: "#3B9B70",
  body: "#263746",
  muted: "#6F8290",
  line: "#C9DAE4",
};

function shape(slide, name, position, fill = "none", line = "none", radius = 0) {
  return slide.shapes.add({
    geometry: radius ? "roundRect" : "rect",
    name,
    position,
    fill,
    line: { style: "solid", fill: line, width: line === "none" ? 0 : 1 },
    ...(radius ? { borderRadius: radius } : {}),
  });
}

function text(slide, name, value, position, style = {}) {
  const item = slide.shapes.add({
    geometry: "textbox",
    name,
    position,
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  item.text = value;
  item.text.style = {
    typeface: FONT,
    fontSize: 22,
    color: C.body,
    verticalAlignment: "middle",
    autoFit: "shrinkText",
    insets: { top: 2, right: 3, bottom: 2, left: 3 },
    ...style,
  };
  return item;
}

function header(slide, title, subtitle = "") {
  shape(slide, "header-background", { left: 0, top: 0, width: W, height: subtitle ? 112 : 94 }, C.white);
  shape(slide, "header-accent", { left: 46, top: 27, width: 7, height: subtitle ? 67 : 48 }, C.cyan, "none", 4);
  text(slide, "slide-title", title, { left: 72, top: 18, width: 1140, height: 60 }, {
    fontSize: 44, bold: true, color: C.navy, alignment: "left",
  });
  if (subtitle) text(slide, "slide-subtitle", subtitle, { left: 74, top: 75, width: 1120, height: 30 }, {
    fontSize: 21, color: C.muted, alignment: "left",
  });
}

function footer(slide, page, citation = "[参考文献原文放置区]") {
  shape(slide, "footer-background", { left: 0, top: 680, width: W, height: 40 }, C.white);
  text(slide, "citation", citation, { left: 48, top: 685, width: 1080, height: 24 }, {
    fontSize: 14, color: C.muted, alignment: "left",
  });
  text(slide, "page", String(page).padStart(2, "0"), { left: 1180, top: 684, width: 52, height: 25 }, {
    fontSize: 14, bold: true, color: C.cyan, alignment: "right",
  });
}

function imageFrame(slide, name, position, label = "医学图片 / 科学视觉") {
  shape(slide, `${name}-frame`, position, C.pale, C.line, 14);
  text(slide, `${name}-label`, label, {
    left: position.left + 20,
    top: position.top + position.height / 2 - 22,
    width: position.width - 40,
    height: 44,
  }, { fontSize: 20, bold: true, color: C.muted, alignment: "center" });
}

function notes(slide, role) {
  slide.speakerNotes.textFrame.setText([
    "[Sources]",
    `- Template layout role: ${role}.`,
    "- Replace placeholders with verified content and record claim and asset provenance here.",
  ].join("\n"));
  slide.speakerNotes.setVisible(true);
}

async function main() {
  const output = path.resolve(process.argv[2] || "medical-conference-starter.pptx");
  await fs.mkdir(path.dirname(output), { recursive: true });
  const deck = Presentation.create({ slideSize: { width: W, height: H } });

  // 1. Title
  {
    const slide = deck.slides.add();
    shape(slide, "background", { left: 0, top: 0, width: W, height: H }, C.pale);
    imageFrame(slide, "hero", { left: 0, top: 0, width: 560, height: H }, "无文字医学主视觉");
    text(slide, "deck-title", "[医学会议演讲标题]", { left: 630, top: 190, width: 560, height: 110 }, {
      fontSize: 54, bold: true, color: C.navy, alignment: "left",
    });
    text(slide, "deck-subtitle", "[一句话解释听众为什么需要关注]", { left: 633, top: 310, width: 520, height: 56 }, {
      fontSize: 24, bold: true, color: C.cyan, alignment: "left",
    });
    shape(slide, "title-divider", { left: 634, top: 395, width: 230, height: 2 }, C.line);
    text(slide, "presenter", "演讲人：[姓名]\n单位：[机构]", { left: 633, top: 420, width: 420, height: 76 }, {
      fontSize: 18, color: C.body, alignment: "left",
    });
    notes(slide, "title");
  }

  // 2. Clinical case
  {
    const slide = deck.slides.add();
    shape(slide, "background", { left: 0, top: 0, width: W, height: H }, C.white);
    header(slide, "[用临床问题建立演讲张力]");
    imageFrame(slide, "case-image", { left: 48, top: 120, width: 430, height: 390 }, "病例场景 / 原医学图片");
    imageFrame(slide, "outcome-image", { left: 800, top: 120, width: 430, height: 390 }, "影像 / 解剖 / 结局");
    text(slide, "bridge", "[事件]\n↓\n[关键机制]\n→\n[临床结局]", { left: 520, top: 200, width: 240, height: 230 }, {
      fontSize: 26, bold: true, color: C.navy, alignment: "center",
    });
    shape(slide, "core-box", { left: 286, top: 555, width: 708, height: 66 }, C.white, C.line, 12);
    text(slide, "core", "[本页一句核心观点]", { left: 306, top: 565, width: 668, height: 46 }, {
      fontSize: 25, bold: true, color: C.navy, alignment: "center",
    });
    footer(slide, 2, "");
    notes(slide, "clinical case");
  }

  // 3. Evidence and key number
  {
    const slide = deck.slides.add();
    shape(slide, "background", { left: 0, top: 0, width: W, height: H }, C.white);
    header(slide, "[数据说明该问题值得被临床关注]", "[限定人群、范围或证据类型]");
    imageFrame(slide, "evidence-visual", { left: 48, top: 145, width: 520, height: 450 }, "地图 / 队列 / 数据视觉");
    text(slide, "metric-label", "[关键指标]", { left: 650, top: 180, width: 500, height: 42 }, {
      fontSize: 24, bold: true, color: C.navy, alignment: "left",
    });
    text(slide, "metric", "≈ XX%", { left: 642, top: 230, width: 520, height: 120 }, {
      fontSize: 72, bold: true, color: C.orange, alignment: "left",
    });
    text(slide, "interpretation", "[该数据对医生或护士意味着什么]\n[最多补充两个限定信息]", { left: 650, top: 385, width: 500, height: 120 }, {
      fontSize: 23, color: C.body, alignment: "left",
    });
    footer(slide, 3);
    notes(slide, "burden or epidemiology");
  }

  // 4. Mechanism
  {
    const slide = deck.slides.add();
    shape(slide, "background", { left: 0, top: 0, width: W, height: H }, C.white);
    header(slide, "[机制链条解释临床结局]", "[核心信息：原因如何逐步影响结局]");
    const labels = ["[起点]", "[反应]", "[细胞]", "[功能]", "[结局]"];
    const colors = [C.orange, C.navy, C.cyan, C.cyan, C.orange];
    for (let i = 0; i < labels.length; i++) {
      const x = 46 + i * 246;
      imageFrame(slide, `mechanism-${i + 1}`, { left: x, top: 170, width: 202, height: 310 }, "无文字视觉");
      shape(slide, `caption-${i + 1}`, { left: x, top: 506, width: 202, height: 64 }, C.white, C.line, 11);
      text(slide, `caption-text-${i + 1}`, labels[i], { left: x + 10, top: 516, width: 182, height: 44 }, {
        fontSize: 21, bold: true, color: colors[i], alignment: "center",
      });
      if (i < labels.length - 1) text(slide, `arrow-${i + 1}`, "→", { left: x + 202, top: 305, width: 44, height: 46 }, {
        fontSize: 34, bold: true, color: i === 3 ? C.orange : C.cyan, alignment: "center",
      });
    }
    footer(slide, 4);
    notes(slide, "biological mechanism");
  }

  // 5. Comparison
  {
    const slide = deck.slides.add();
    shape(slide, "background", { left: 0, top: 0, width: W, height: H }, C.white);
    header(slide, "[两个维度共同决定临床风险]");
    text(slide, "left-heading", "[维度 A]", { left: 90, top: 125, width: 430, height: 44 }, {
      fontSize: 29, bold: true, color: C.navy, alignment: "center",
    });
    text(slide, "right-heading", "[维度 B]", { left: 760, top: 125, width: 430, height: 44 }, {
      fontSize: 29, bold: true, color: C.cyan, alignment: "center",
    });
    imageFrame(slide, "comparison-left", { left: 58, top: 180, width: 500, height: 350 }, "原医学图片 / 检查");
    imageFrame(slide, "comparison-right", { left: 722, top: 180, width: 500, height: 350 }, "原医学图片 / 微结构");
    text(slide, "not-equal", "≠", { left: 588, top: 315, width: 104, height: 80 }, {
      fontSize: 58, bold: true, color: C.orange, alignment: "center",
    });
    shape(slide, "core-box", { left: 326, top: 574, width: 628, height: 62 }, C.white, C.line, 12);
    text(slide, "core", "[一句话解释比较关系]", { left: 346, top: 584, width: 588, height: 42 }, {
      fontSize: 24, bold: true, color: C.navy, alignment: "center",
    });
    footer(slide, 5);
    notes(slide, "diagnostic or conceptual comparison");
  }

  // 6. Conclusion
  {
    const slide = deck.slides.add();
    shape(slide, "background", { left: 0, top: 0, width: W, height: H }, C.white);
    header(slide, "[用临床行动解决开场问题]", "[总结应回答：听众接下来应该记住或做什么]");
    imageFrame(slide, "closing-visual", { left: 48, top: 150, width: 520, height: 440 }, "健康结局 / 临床行动视觉");
    const actions = [
      { y: 185, value: "[行动 1]", color: C.orange },
      { y: 325, value: "[行动 2]", color: C.cyan },
      { y: 465, value: "[行动 3]", color: C.green },
    ];
    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      shape(slide, `action-${i + 1}`, { left: 690, top: action.y, width: 360, height: 78 }, C.white, action.color, 39);
      text(slide, `action-text-${i + 1}`, action.value, { left: 710, top: action.y + 11, width: 320, height: 56 }, {
        fontSize: 27, bold: true, color: action.color, alignment: "center",
      });
      if (i < 2) text(slide, `action-arrow-${i + 1}`, "↓", { left: 827, top: action.y + 80, width: 86, height: 50 }, {
        fontSize: 32, bold: true, color: C.navy, alignment: "center",
      });
    }
    shape(slide, "final-statement", { left: 240, top: 620, width: 800, height: 54 }, C.white, C.line, 12);
    text(slide, "final-statement-text", "[演讲结束时留在屏幕上的核心观点]", { left: 260, top: 628, width: 760, height: 38 }, {
      fontSize: 22, bold: true, color: C.navy, alignment: "center",
    });
    footer(slide, 6, "");
    notes(slide, "conclusion");
  }

  const file = await PresentationFile.exportPptx(deck);
  await file.save(output);
  console.log(output);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
