/* =========================================================
 *  个人作品集 · 页面逻辑
 *  无需修改本文件，内容请编辑 js/data.js
 * ========================================================= */
(function () {
  "use strict";

  var D = window.PORTFOLIO_DATA || (typeof PORTFOLIO_DATA !== "undefined" ? PORTFOLIO_DATA : null);
  if (!D) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function isRealLink(url) {
    return typeof url === "string" && url.trim() !== "" && url.trim() !== "#" && url.indexOf("example.com") === -1;
  }

  function safeUrl(url) {
    return typeof url === "string" ? url.trim() : "";
  }

  // 鲜明配色（按作品 / 技能分组循环使用）
  var PALETTE = [
    { c: "#1F3BFF", ink: "#FFFFFF" },
    { c: "#FF4D1C", ink: "#FFFFFF" },
    { c: "#FFC400", ink: "#111111" },
    { c: "#00A36C", ink: "#FFFFFF" },
    { c: "#FF2E88", ink: "#FFFFFF" },
    { c: "#00A3C4", ink: "#FFFFFF" }
  ];

  /* ---------------- 个人介绍 ---------------- */
  function renderHero() {
    document.title = D.name + " · 个人作品集";
    $("#heroName").textContent = D.name;
    $("#heroRole").textContent = D.role || "";
    $("#brand").textContent = D.name;
    $("#footerName").textContent = D.name;
    $("#footerText").textContent = "© " + new Date().getFullYear() + " · 个人作品集";
    $("#heroBio").textContent = D.bio || "";

    var tags = $("#heroTags");
    (D.tags || []).forEach(function (t) { tags.appendChild(el("span", "tag", t)); });

    var avatar = $("#avatar");
    if (D.avatarImage) {
      var img = document.createElement("img");
      img.src = D.avatarImage;
      img.alt = D.name;
      img.onerror = function () { img.remove(); avatar.textContent = (D.name || "我").charAt(0); };
      avatar.appendChild(img);
    } else {
      avatar.textContent = (D.name || "我").charAt(0);
    }

    var contact = $("#heroContact");
    if (D.email) {
      // 仅展示邮箱文本，不设置 mailto 链接
      var mail = el("span", "contact-item");
      mail.appendChild(el("span", "contact-label", "邮箱"));
      mail.appendChild(el("span", "contact-value", D.email));
      contact.appendChild(mail);
    }
    (D.socials || []).forEach(function (s) {
      if (!isRealLink(s.url)) return;
      var link = el("a", "contact-item");
      link.href = s.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      var shown = s.url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
      link.appendChild(el("span", "contact-label", s.label || "主页"));
      link.appendChild(el("span", "contact-value", shown + " ↗"));
      contact.appendChild(link);
    });
  }

  /* ---------------- 滚动字幕条 ---------------- */
  function renderMarquee() {
    var track = $("#marqueeTrack");
    var bits = ["个人作品集", D.name];
    (D.tags || []).forEach(function (t) { bits.push(t); });
    bits.push("作品 " + ((D.works || []).length) + " 项");
    bits.push("PORTFOLIO");
    var text = bits.filter(Boolean).join("  ✦  ") + "  ✦  ";

    for (var k = 0; k < 2; k++) {
      var span = el("span", "marquee-item", text);
      track.appendChild(span);
    }
  }

  /* ---------------- 技能展示 ---------------- */
  function renderSkills() {
    var grid = $("#skillsGrid");
    (D.skills || []).forEach(function (group, gi) {
      var card = el("div", "skill-group reveal");
      card.style.setProperty("--dot", PALETTE[gi % PALETTE.length].c);

      var head = el("h3", "skill-group-head");
      head.appendChild(el("span", "skill-group-name", group.group));
      head.appendChild(el("span", "skill-group-count", String((group.items || []).length).padStart(2, "0")));
      card.appendChild(head);

      var list = el("ul", "skill-list");
      (group.items || []).forEach(function (item) {
        var li = el("li", "skill-item");
        li.appendChild(el("span", "skill-name", item.name));
        if (item.desc) li.appendChild(el("span", "skill-desc", item.desc));
        list.appendChild(li);
      });
      card.appendChild(list);
      grid.appendChild(card);
    });
  }

  /* ---------------- 作品集（展开式列表） ---------------- */
  function makeLink(work, className) {
    if (!isRealLink(work.link)) {
      return el("span", className + " is-disabled", "链接待补充");
    }
    var a = el("a", className);
    a.href = safeUrl(work.link);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.appendChild(document.createTextNode(work.linkLabel || "查看作品"));
    a.appendChild(document.createTextNode(" ↗"));
    return a;
  }

  function renderWorks() {
    var list = $("#worksList");
    var works = D.works || [];
    var hoverCapable = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    $("#worksCount").textContent = "共 " + String(works.length).padStart(2, "0") + " 项 · " + (hoverCapable ? "悬停查看详情" : "点击展开详情");

    function setOpen(index) {
      $$(".work-item", list).forEach(function (it, idx) {
        var on = idx === index;
        it.classList.toggle("open", on);
        var btn = $(".work-row", it);
        if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
      });
    }

    works.forEach(function (w, i) {
      var color = PALETTE[i % PALETTE.length];
      var item = el("article", "work-item");
      item.id = "work-" + i;
      item.style.setProperty("--c", color.c);
      item.style.setProperty("--c-ink", color.ink);

      // 收起状态的行
      var row = el("button", "work-row");
      row.type = "button";
      row.setAttribute("aria-expanded", "false");
      row.setAttribute("aria-controls", "work-panel-" + i);

      row.appendChild(el("span", "work-index", String(i + 1).padStart(2, "0")));

      var main = el("span", "work-main");
      main.appendChild(el("span", "work-title", w.title));
      if (w.summary) main.appendChild(el("span", "work-tagline", w.summary));
      row.appendChild(main);

      if (w.tag) row.appendChild(el("span", "work-tagchip", w.tag));

      var plus = el("span", "work-plus", "+");
      plus.setAttribute("aria-hidden", "true");
      row.appendChild(plus);
      item.appendChild(row);

      // 展开面板
      var panel = el("div", "work-panel");
      panel.id = "work-panel-" + i;
      var inner = el("div", "work-panel-inner");
      var content = el("div", "work-panel-content");

      // 封面
      var cover = el("div", "work-cover");
      if (w.cover) {
        var img = document.createElement("img");
        img.src = w.cover;
        img.alt = w.title || "作品封面";
        img.loading = "lazy";
        img.onerror = function () { img.remove(); cover.appendChild(el("span", "work-cover-num", String(i + 1).padStart(2, "0"))); };
        cover.appendChild(img);
      } else {
        cover.appendChild(el("span", "work-cover-num", String(i + 1).padStart(2, "0")));
      }
      content.appendChild(cover);

      // 详情
      var info = el("div", "work-info");
      var detail = el("dl", "work-detail");
      function addRow(label, value) {
        if (!value) return;
        var rowEl = el("div", "detail-row");
        rowEl.appendChild(el("dt", "", label));
        rowEl.appendChild(el("dd", "", value));
        detail.appendChild(rowEl);
      }
      addRow("背景", w.background);
      addRow("职责", w.duty);
      addRow("成果", w.outcome);
      info.appendChild(detail);

      if (w.tools && w.tools.length) {
        var tools = el("div", "tools");
        tools.appendChild(el("span", "tools-label", "工具"));
        w.tools.forEach(function (t) { tools.appendChild(el("span", "tool-chip", t)); });
        info.appendChild(tools);
      }

      var foot = el("div", "work-foot");
      foot.appendChild(makeLink(w, "work-link"));
      info.appendChild(foot);

      content.appendChild(info);
      inner.appendChild(content);
      panel.appendChild(inner);
      item.appendChild(panel);

      if (hoverCapable) {
        // 桌面端：鼠标悬停即展开该项详情，无需点击；点击同样定位到该项
        item.addEventListener("mouseenter", function () { setOpen(i); });
        row.addEventListener("click", function () { setOpen(i); });
      } else {
        // 触屏端：点击展开 / 收起
        row.addEventListener("click", function () {
          setOpen(item.classList.contains("open") ? -1 : i);
        });
      }

      list.appendChild(item);
    });

    // 默认展开第一项
    if (works.length) setOpen(0);
  }

  /* ---------------- 学习 / 实践经历（按类别分组） ---------------- */
  function renderExperiences() {
    var list = $("#expList");
    var groups = [];
    (D.experiences || []).forEach(function (exp, i) {
      var cat = exp.category || "其他经历";
      var g = null;
      for (var k = 0; k < groups.length; k++) {
        if (groups[k].name === cat) { g = groups[k]; break; }
      }
      if (!g) { g = { name: cat, items: [] }; groups.push(g); }
      g.items.push({ exp: exp, index: i });
    });

    groups.forEach(function (g, gi) {
      var groupEl = el("li", "exp-group reveal");
      groupEl.style.transitionDelay = (gi % 3) * 70 + "ms";

      var head = el("h3", "exp-group-head");
      head.appendChild(el("span", "exp-group-name", g.name));
      head.appendChild(el("span", "exp-group-count", "N° " + String(g.items.length).padStart(2, "0")));
      groupEl.appendChild(head);

      var itemsBox = el("ol", "exp-items");
      g.items.forEach(function (entry) {
        var exp = entry.exp;
        var color = PALETTE[(entry.index + 2) % PALETTE.length];
        var item = el("li", "exp-item");
        item.style.setProperty("--c", color.c);

        item.appendChild(el("span", "exp-period", exp.period || ""));

        var content = el("div", "exp-content");
        content.appendChild(el("h3", "exp-title", exp.title));
        var meta = [];
        if (exp.org) meta.push(exp.org);
        if (exp.role) meta.push(exp.role);
        if (meta.length) content.appendChild(el("p", "exp-meta", meta.join(" · ")));
        if (exp.desc) content.appendChild(el("p", "exp-desc", exp.desc));
        item.appendChild(content);

        itemsBox.appendChild(item);
      });
      groupEl.appendChild(itemsBox);
      list.appendChild(groupEl);
    });
  }

  /* ---------------- 打印版简历（A4 PDF） ---------------- */
  function renderPrintResume() {
    var root = $("#resumePrint");
    root.innerHTML = "";

    var header = el("header", "rp-header");
    header.appendChild(el("h1", "rp-name", D.name));
    if (D.role) header.appendChild(el("p", "rp-role", D.role));
    var contactBits = [];
    if (D.email) contactBits.push(D.email);
    (D.socials || []).forEach(function (s) { if (isRealLink(s.url)) contactBits.push(s.label + ": " + s.url); });
    if (contactBits.length) header.appendChild(el("p", "rp-contact", contactBits.join("  |  ")));
    root.appendChild(header);

    if (D.bio) {
      addPrintSection(root, "个人简介", function (box) {
        box.appendChild(el("p", "rp-text", D.bio));
      });
    }

    if (D.tags && D.tags.length) {
      addPrintSection(root, "个人标签", function (box) {
        box.appendChild(el("p", "rp-text", D.tags.join(" · ")));
      });
    }

    if (D.skills && D.skills.length) {
      addPrintSection(root, "技能展示", function (box) {
        D.skills.forEach(function (g) {
          var names = (g.items || []).map(function (it) { return it.name + (it.desc ? "（" + it.desc + "）" : ""); });
          var p = el("p", "rp-text");
          p.appendChild(el("strong", "", g.group + "："));
          p.appendChild(document.createTextNode(names.join("；")));
          box.appendChild(p);
        });
      });
    }

    if (D.works && D.works.length) {
      addPrintSection(root, "作品集", function (box) {
        D.works.forEach(function (w, i) {
          var item = el("div", "rp-item");
          item.appendChild(el("h3", "rp-item-title", (i + 1) + ". " + w.title + (w.tag ? "  ·  " + w.tag : "")));
          if (w.summary) item.appendChild(el("p", "rp-text", w.summary));
          if (w.background) { var p1 = el("p", "rp-text"); p1.appendChild(el("strong", "", "背景：")); p1.appendChild(document.createTextNode(w.background)); item.appendChild(p1); }
          if (w.duty) { var p2 = el("p", "rp-text"); p2.appendChild(el("strong", "", "职责：")); p2.appendChild(document.createTextNode(w.duty)); item.appendChild(p2); }
          if (w.outcome) { var p3 = el("p", "rp-text"); p3.appendChild(el("strong", "", "成果：")); p3.appendChild(document.createTextNode(w.outcome)); item.appendChild(p3); }
          if (w.tools && w.tools.length) { var p4 = el("p", "rp-text"); p4.appendChild(el("strong", "", "工具：")); p4.appendChild(document.createTextNode(w.tools.join("、"))); item.appendChild(p4); }
          if (isRealLink(w.link)) { var p5 = el("p", "rp-text rp-link"); p5.appendChild(el("strong", "", "链接：")); p5.appendChild(document.createTextNode(w.link)); item.appendChild(p5); }
          box.appendChild(item);
        });
      });
    }

    if (D.experiences && D.experiences.length) {
      addPrintSection(root, "学习与实践经历", function (box) {
        D.experiences.forEach(function (exp) {
          var item = el("div", "rp-item");
          var head = el("p", "rp-item-head");
          head.appendChild(el("strong", "", exp.period || ""));
          head.appendChild(document.createTextNode("  " + exp.title + (exp.org ? " · " + exp.org : "") + (exp.role ? " · " + exp.role : "")));
          item.appendChild(head);
          if (exp.desc) item.appendChild(el("p", "rp-text", exp.desc));
          box.appendChild(item);
        });
      });
    }
  }

  function addPrintSection(root, title, fill) {
    var sec = el("section", "rp-section");
    sec.appendChild(el("h2", "rp-section-title", title));
    var box = el("div", "rp-section-body");
    fill(box);
    sec.appendChild(box);
    root.appendChild(sec);
  }

  /* ---------------- 交互：导出 PDF / 复制链接 ---------------- */
  var toastTimer = null;
  function showToast(msg, ms) {
    var toast = $("#toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, ms || 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  /* 按需加载 PDF 相关脚本（首屏不加载约 1MB 的 jsPDF + 字体库） */
  var pdfLibsPromise = null;
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("脚本加载失败: " + src)); };
      document.head.appendChild(s);
    });
  }
  function loadPdfLibs() {
    if (window.ResumePDF && typeof window.ResumePDF.create === "function") return Promise.resolve();
    if (!pdfLibsPromise) {
      pdfLibsPromise = loadScript("js/lib/jspdf.umd.min.js")
        .then(function () { return loadScript("js/lib/pdf-fonts.js"); })
        .then(function () { return loadScript("js/resume-pdf.js"); })
        .catch(function (err) { pdfLibsPromise = null; throw err; });
    }
    return pdfLibsPromise;
  }

  function initActions() {
    var btnPdf = $("#btnPdf");
    var btnPdfLabel = btnPdf.innerHTML;
    var pdfBusy = false;

    btnPdf.addEventListener("click", function () {
      if (pdfBusy) return;
      pdfBusy = true;
      btnPdf.disabled = true;
      btnPdf.textContent = "正在生成 PDF…";
      showToast("正在生成 PDF 简历…", 1600);

      var done = function () {
        pdfBusy = false;
        btnPdf.disabled = false;
        btnPdf.innerHTML = btnPdfLabel;
      };

      // 按需加载 PDF 库 → 前端直接生成 A4 PDF 并下载
      loadPdfLibs().then(function () {
        var doc = window.ResumePDF.create(D);
        doc.save((D.name || "个人") + "_个人简历.pdf");
        showToast("PDF 简历已开始下载", 2600);
        done();
      }).catch(function (err) {
        console.error(err);
        done();
        // 降级：浏览器打印为 PDF
        showToast("直接生成失败，已切换为打印模式（请取消勾选「页眉和页脚」）", 4200);
        setTimeout(function () { window.print(); }, 400);
      });
    });

    $("#btnShare").addEventListener("click", function () {
      // 优先复制 data.js 中配置的线上公开地址；没配置时才用当前地址
      var url = (D.siteUrl && D.siteUrl.trim()) ? D.siteUrl.trim() : location.href;
      copyText(url).then(function (ok) {
        if (ok) {
          showToast("已复制分享链接：" + url, 3200);
        } else {
          window.prompt("自动复制失败，请手动复制以下链接：", url);
        }
      });
    });
  }

  /* ---------------- 滚动渐显 & 导航高亮 ---------------- */
  function initReveal() {
    var items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (n) { io.observe(n); });
  }

  function initNav() {
    var sections = ["about", "skills", "works", "experience"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    window.addEventListener("scroll", function () {
      var y = window.scrollY + 130;
      var active = "about";
      sections.forEach(function (sec) {
        if (sec.offsetTop <= y) active = sec.id;
      });
      $$(".nav-links a").forEach(function (a) {
        a.classList.toggle("active", a.dataset.nav === active);
      });
      $("#nav").classList.toggle("scrolled", window.scrollY > 10);
    }, { passive: true });
  }

  /* ---------------- 启动 ---------------- */
  renderHero();
  renderMarquee();
  renderSkills();
  renderWorks();
  renderExperiences();
  renderPrintResume();
  initActions();
  initReveal();
  initNav();
})();
