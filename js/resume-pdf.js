/* =========================================================
 *  个人作品集 · 直接生成 A4 PDF 简历（纯前端，离线可用）
 *  依赖：js/lib/jspdf.umd.min.js、js/lib/pdf-fonts.js（内嵌中文字体）
 *  入口：window.ResumePDF.create(PORTFOLIO_DATA) 返回 jsPDF 实例
 * ========================================================= */
(function (global) {
  "use strict";

  var MM = 25.4 / 72;
  var PAGE = { w: 210, h: 297, ml: 16, mr: 16, mt: 15, mb: 15 };
  var CW = PAGE.w - PAGE.ml - PAGE.mr;

  var INK = [17, 24, 39];
  var MUTED = [75, 85, 99];
  var SOFT = [120, 128, 140];
  var ACCENT = [31, 59, 255];
  var LINE = [209, 213, 219];
  var NO_LINE_START = "）】》」』，。、；：！？,.;:!?)";

  function isRealLink(url) {
    return typeof url === "string" && url.trim() !== "" && url.trim() !== "#" && url.indexOf("example.com") === -1;
  }

  function create(D) {
    var jspdfNs = global.jspdf || {};
    var JsPDF = jspdfNs.jsPDF;
    if (!JsPDF) throw new Error("jsPDF 未加载");
    var reg = global.PDF_FONT_REGULAR;
    var bold = global.PDF_FONT_BOLD;
    if (!reg || !bold) throw new Error("PDF 字体资源未加载");

    var doc = new JsPDF({ unit: "mm", format: "a4", compress: true });
    var FONT = "NotoSansSC";
    doc.addFileToVFS("NotoSansSC-Regular.ttf", reg);
    doc.addFont("NotoSansSC-Regular.ttf", FONT, "normal");
    doc.addFileToVFS("NotoSansSC-Bold.ttf", bold);
    doc.addFont("NotoSansSC-Bold.ttf", FONT, "bold");
    doc.setFont(FONT, "normal");
    doc.setTextColor(INK[0], INK[1], INK[2]);

    doc.setProperties({
      title: (D.name || "个人") + " - 个人简历",
      author: D.name || "",
      subject: "个人简历",
      creator: "个人作品集网页"
    });

    var y = PAGE.mt + 7.5;

    function newPage() {
      doc.addPage();
      y = PAGE.mt + 4;
    }

    function ensure(h) {
      if (y + h > PAGE.h - PAGE.mb - 5) newPage();
    }

    /* ---------- 富文本换行（支持加粗 / 颜色 / 链接混排） ---------- */
    function wrap(segs, width, size) {
      doc.setFontSize(size);
      var lines = [];
      var runs = [];
      var curW = 0;

      function flush() {
        if (runs.length) lines.push({ runs: runs, w: curW });
        runs = [];
        curW = 0;
      }

      segs.forEach(function (seg) {
        var isBold = !!seg.bold;
        // 提前把段落里的连续空白压缩成一个
        var text = String(seg.text || "").replace(/\s+/g, " ");
        doc.setFont(FONT, isBold ? "bold" : "normal");
        for (var i = 0; i < text.length; i++) {
          var ch = text.charAt(i);
          if (ch === "\n") { flush(); continue; }
          var cw = doc.getTextWidth(ch);
          // 标点符号压缩规则：行尾不出现开括号，行首不出现收尾标点
          if (curW + cw > width + 0.01 && runs.length && NO_LINE_START.indexOf(ch) === -1) {
            flush();
            if (ch === " ") continue;
          }
          var last = runs[runs.length - 1];
          if (last && last.bold === isBold && last.color === seg.color && last.link === seg.link) {
            last.text += ch;
          } else {
            runs.push({ text: ch, bold: isBold, color: seg.color, link: seg.link });
          }
          curW += cw;
        }
      });
      flush();
      return lines;
    }

    function drawLines(lines, x, size, lineH) {
      lines.forEach(function (line) {
        ensure(lineH);
        y += lineH;
        var base = y;
        var cx = x;
        doc.setFontSize(size);
        line.runs.forEach(function (run) {
          doc.setFont(FONT, run.bold ? "bold" : "normal");
          var c = run.color || INK;
          doc.setTextColor(c[0], c[1], c[2]);
          if (run.link) {
            doc.textWithLink(run.text, cx, base, { url: run.link });
          } else {
            doc.text(run.text, cx, base);
          }
          cx += doc.getTextWidth(run.text);
        });
      });
    }

    function para(segs, opts) {
      opts = opts || {};
      var size = opts.size || 9.5;
      var lineH = opts.lineH || size * MM * 1.5;
      var x = opts.x !== undefined ? opts.x : PAGE.ml;
      var width = opts.width || CW;
      var lines = wrap(segs, width, size);
      drawLines(lines, x, size, lineH);
      y += opts.gap !== undefined ? opts.gap : 1.6;
    }

    function txt(s, extra) {
      var o = { text: s };
      if (extra) for (var k in extra) o[k] = extra[k];
      return o;
    }

    /* ---------- 版面元素 ---------- */
    function header() {
      // 姓名
      doc.setFont(FONT, "bold");
      doc.setFontSize(21);
      doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text(D.name || "", PAGE.ml, y);
      y += 2.4;

      // 定位
      if (D.role) {
        para([txt(D.role)], { size: 10.2, lineH: 5.6, gap: 1.6 });
      }

      // 联系方式
      var bits = [];
      if (D.email) bits.push(txt("邮箱：" + D.email));
      (D.socials || []).forEach(function (s) {
        if (!isRealLink(s.url)) return;
        if (bits.length) bits.push(txt("    "));
        bits.push(txt((s.label || "主页") + "：", { color: MUTED }));
        bits.push(txt(s.url, { color: ACCENT, link: s.url }));
      });
      if (bits.length) {
        para(bits, { size: 8.5, lineH: 4.6, gap: 0 });
      }

      y += 2.2;
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.4);
      doc.line(PAGE.ml, y, PAGE.w - PAGE.mr, y);
      y += 6.4;
    }

    function sectionTitle(title) {
      ensure(16);
      y += 6.6;
      doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.rect(PAGE.ml, y - 4.1, 1.8, 4.6, "F");
      doc.setFont(FONT, "bold");
      doc.setFontSize(11.5);
      doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text(title, PAGE.ml + 4.2, y);
      y += 2.3;
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.25);
      doc.line(PAGE.ml, y, PAGE.w - PAGE.mr, y);
      y += 5.2;
    }

    function labeled(label, text, extra) {
      var segs = [txt(label, { bold: true })];
      segs.push(txt(text, extra || {}));
      para(segs, { size: 9.3, lineH: 4.75, gap: 1.1 });
    }

    /* ---------- 各模块内容 ---------- */
    header();

    if (D.bio) {
      sectionTitle("个人简介");
      para([txt(D.bio)], { size: 9.3, lineH: 4.75, gap: 1.2 });
    }

    if (D.tags && D.tags.length) {
      sectionTitle("个人标签");
      para([txt(D.tags.join("  ·  "))], { size: 9.3, lineH: 4.75, gap: 1.2 });
    }

    if (D.skills && D.skills.length) {
      sectionTitle("技能展示");
      D.skills.forEach(function (g) {
        var names = (g.items || []).map(function (it) {
          return it.name + (it.desc ? "（" + it.desc + "）" : "");
        });
        labeled(g.group + "：", names.join("；"));
      });
    }

    if (D.works && D.works.length) {
      sectionTitle("作品集");
      D.works.forEach(function (w, i) {
        var titleSegs = [txt((i + 1) + ". " + w.title, { bold: true })];
        if (w.tag) titleSegs.push(txt("  ·  " + w.tag, { color: MUTED }));
        var fields = [];
        if (w.summary) fields.push([txt(w.summary)]);
        if (w.background) fields.push([txt("背景：", { bold: true }), txt(w.background)]);
        if (w.duty) fields.push([txt("职责：", { bold: true }), txt(w.duty)]);
        if (w.outcome) fields.push([txt("成果：", { bold: true }), txt(w.outcome)]);
        if (w.tools && w.tools.length) fields.push([txt("工具：", { bold: true }), txt(w.tools.join("、"))]);
        if (isRealLink(w.link)) fields.push([txt("链接：", { bold: true }), txt(w.link, { color: ACCENT, link: w.link })]);

        // 预估整项高度，尽量不让同一作品被拆分到两页（除非它本身超过一页）
        var h = wrap(titleSegs, CW, 10.2).length * 5.2 + 0.9 + 1.8;
        fields.forEach(function (f) { h += wrap(f, CW, 9.3).length * 4.75 + 1.1; });
        var limit = PAGE.h - PAGE.mb - 5;
        if (y + h > limit && y > PAGE.mt + 35) newPage();

        para(titleSegs, { size: 10.2, lineH: 5.2, gap: 0.9 });
        fields.forEach(function (f) {
          para(f, { size: 9.3, lineH: 4.75, gap: 1.1 });
        });
        y += 1.8;
      });
    }

    if (D.experiences && D.experiences.length) {
      sectionTitle("学习与实践经历");
      D.experiences.forEach(function (exp) {
        ensure(12);
        var head = [];
        if (exp.period) head.push(txt(exp.period + "  ", { bold: true }));
        var rest = exp.title || "";
        if (exp.org) rest += (rest ? " · " : "") + exp.org;
        if (exp.role) rest += (rest ? " · " : "") + exp.role;
        if (rest) head.push(txt(rest));
        para(head, { size: 9.6, lineH: 5.0, gap: 0.8 });
        if (exp.desc) para([txt(exp.desc)], { size: 9.3, lineH: 4.75, gap: 1.0 });
        y += 1.4;
      });
    }

    /* ---------- 页脚：页码（覆盖每一页） ---------- */
    var total = doc.internal.getNumberOfPages();
    var author = D.name || "";
    for (var p = 1; p <= total; p++) {
      doc.setPage(p);
      doc.setFont(FONT, "normal");
      doc.setFontSize(8);
      doc.setTextColor(SOFT[0], SOFT[1], SOFT[2]);
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
      doc.setLineWidth(0.2);
      doc.line(PAGE.ml, PAGE.h - PAGE.mb + 2, PAGE.w - PAGE.mr, PAGE.h - PAGE.mb + 2);
      doc.text(author + " · 个人简历", PAGE.ml, PAGE.h - PAGE.mb + 6);
      doc.text(p + " / " + total, PAGE.w - PAGE.mr, PAGE.h - PAGE.mb + 6, { align: "right" });
    }

    return doc;
  }

  global.ResumePDF = { create: create };
})(typeof window !== "undefined" ? window : globalThis);
