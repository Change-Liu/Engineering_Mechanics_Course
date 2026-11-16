/* topbar transparency on cover */
const topbar = document.querySelector(".docs-topbar");
// 顶栏外部入口（课程作业、课程讨论等）来自课程的 course.json → links，由发布程序写入 window.COURSE_CONFIG。
// 每个入口：url 用于正式网站；localUrl 只在本机预览时使用。两者都为空时不显示，因此可以随时拆掉某个模块。
const courseLinks = ((window.COURSE_CONFIG || {}).links || []);
const isLocalPreview = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname) || location.protocol === "file:";
if (topbar) {
  courseLinks.forEach(function (item) {
    const href = (isLocalPreview && item.localUrl) || item.url;
    if (!href) return;
    const link = document.createElement("a");
    link.href = href;
    link.className = "course-homework-link course-link-" + item.id;
    link.textContent = item.label;
    link.target = "_blank";
    link.rel = "noopener";
    topbar.insertBefore(link, topbar.querySelector(".topbar-logo"));
  });
}
// 每节标题下的“讨论本节”：入口配置了 sectionUrl（正式网站）或 sectionLocalUrl（本机预览）时显示。
// 地址模板中 {anchor} 换成“页面#小节编号”，{title} 换成小节标题（均已编码），由论坛模块找到或建立这一节的讨论帖。
courseLinks.forEach(function (item) {
  const template = (isLocalPreview && item.sectionLocalUrl) || item.sectionUrl;
  if (!template) return;
  const page = decodeURIComponent(location.pathname.split("/").pop() || "index.html") || "index.html";
  document.querySelectorAll(".doc-section[id]").forEach(function (section) {
    const heading = section.querySelector(":scope > h2, :scope > h3");
    if (!heading) return;
    const title = heading.textContent.replace(/\s+/g, " ").trim();
    const link = document.createElement("a");
    link.className = "section-discuss-link";
    link.href = template.replace("{anchor}", encodeURIComponent(page + "#" + section.id)).replace("{title}", encodeURIComponent(title));
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = item.sectionLabel || "讨论本节";
    const box = document.createElement("div");
    box.className = "section-discuss";
    box.appendChild(link);
    heading.insertAdjacentElement("afterend", box);
  });
});
const cover = document.querySelector(".cover-hero");

function updateTopbarStyle() {
  if (!topbar || !cover) return;
  const coverBottom = cover.getBoundingClientRect().bottom;
  if (coverBottom > 58) {
    topbar.classList.add("is-on-cover");
  } else {
    topbar.classList.remove("is-on-cover");
  }
}

if (cover) {
  window.addEventListener("scroll", updateTopbarStyle, { passive: true });
  updateTopbarStyle();
}

const siteFooter = document.querySelector(".site-footer");

function updateFixedFooterState() {
  if (!siteFooter) return;
  if (!cover) {
    document.body.classList.add("footer-fixed");
    return;
  }
  const coverBottom = cover.getBoundingClientRect().bottom;
  document.body.classList.toggle("footer-fixed", coverBottom <= 1);
}

if (siteFooter) {
  window.addEventListener("scroll", updateFixedFooterState, { passive: true });
  window.addEventListener("resize", updateFixedFooterState);
  updateFixedFooterState();
}

const COURSE_CONTENT = window.COURSE_CONTENT || {};
const timelineContent = COURSE_CONTENT.timeline || {};
const subjectContent = COURSE_CONTENT.subjects || {};
const relationContent = COURSE_CONTENT.relations || {};
const routeContent = COURSE_CONTENT.routes || {};

function setTimelineDetail(key, personIndex = 0) {
  const people = timelineContent[key];
  const detail = document.querySelector(".timeline-detail");
  if (!people || !detail) return;

  document.querySelectorAll(".timeline-card").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.person === key);
    card.setAttribute("aria-pressed", String(card.dataset.person === key));
  });
  const selected = document.querySelector(`.timeline-card[data-person="${key}"]`);
  const person = people[personIndex] || people[0];
  const select = document.querySelector('.timeline-mobile-select select');
  if (select) select.value = key;
  detail.dataset.group = key;
  detail.innerHTML = `
    <p class="timeline-overview">${selected.querySelector('p').textContent}</p>
    <div class="timeline-person-tabs" role="tablist" aria-label="本阶段人物">
      ${people.map((item, index) => `<button type="button" role="tab" id="timeline-person-${index}" data-person-index="${index}" aria-controls="timeline-person-detail" aria-selected="${index === personIndex}" tabindex="${index === personIndex ? 0 : -1}">${item.shortName}</button>`).join('')}
    </div>
    <div id="timeline-person-detail" role="tabpanel" aria-labelledby="timeline-person-${personIndex}">
    <div class="timeline-people">
        <article class="${person.image ? '' : 'timeline-person-text'}">
          ${person.image ? `<img src="${person.image}" alt="${person.alt}" width="92" height="118" />` : ''}
          <div>
            <strong>${person.name}</strong>
            <p>${person.contribution}</p>
            ${person.portraitNote ? `<p class="portrait-note">${person.portraitNote}</p>` : ""}
            ${person.image ? `<p class="portrait-source">图片源于维基百科</p>` : ""}
          </div>
        </article>
    </div>
    </div>
  `;
}

function setSubjectDetail(key) {
  const item = subjectContent[key];
  const detail = document.querySelector(".subject-detail");
  if (!item || !detail) return;
  document.querySelectorAll(".subject-card").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.subject === key);
  });
  detail.innerHTML = `<strong>${item.title}</strong><p>${item.text}</p>`;
}

function setRelationDetail(key) {
  const item = relationContent[key];
  const detail = document.querySelector(".relation-detail");
  if (!item || !detail) return;
  document.querySelectorAll(".relation-node").forEach((node) => {
    node.classList.toggle("is-selected", node.dataset.course === key);
  });
  detail.innerHTML = `<strong>${item.title}</strong><p>${item.text}</p>`;
}

function setRouteDetail(key) {
  const item = routeContent[key];
  const detail = document.querySelector(".route-detail");
  if (!item || !detail) return;
  document.querySelectorAll(".route-node").forEach((node) => {
    node.classList.toggle("is-selected", node.dataset.route === key);
  });
  detail.innerHTML = `<strong>${item.title}</strong><p>${item.text}</p>`;
}

try {
  document.querySelectorAll(".timeline-card").forEach((card) => {
    const update = () => setTimelineDetail(card.dataset.person);
    card.addEventListener("click", update);
    card.title = timelineContent[card.dataset.person].map(person => person.shortName).join('、');
    card.setAttribute('aria-label', card.querySelector('span').textContent);
  });
  const select = document.querySelector('.timeline-mobile-select select');
  if (select) {
    document.querySelectorAll('.timeline-card').forEach(card => {
      const option = document.createElement('option');
      option.value = card.dataset.person;
      option.textContent = card.querySelector('span').textContent;
      select.append(option);
    });
    select.addEventListener('change', () => setTimelineDetail(select.value));
  }
  const detail = document.querySelector('.timeline-detail');
  function selectPerson(index) {
    setTimelineDetail(detail.dataset.group, index);
    detail.querySelector(`[data-person-index="${index}"]`).focus({ preventScroll: true });
  }
  detail?.addEventListener('click', event => {
    const tab = event.target.closest('[data-person-index]');
    if (tab) selectPerson(Number(tab.dataset.personIndex));
  });
  detail?.addEventListener('keydown', event => {
    const tab = event.target.closest('[data-person-index]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const count = timelineContent[detail.dataset.group].length;
    const index = Number(tab.dataset.personIndex);
    selectPerson(event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + count) % count);
  });
  setTimelineDetail('mozi');
} catch (e) { console.warn("timeline-card setup failed:", e); }



try {
  document.querySelectorAll(".subject-card").forEach((card) => {
    const update = () => setSubjectDetail(card.dataset.subject);
    card.addEventListener("mouseenter", update);
    card.addEventListener("focus", update);
    card.addEventListener("click", update);
  });
} catch (e) { console.warn("subject-card setup failed:", e); }

try {
  document.querySelectorAll(".relation-node").forEach((node) => {
    const update = () => setRelationDetail(node.dataset.course);
    node.addEventListener("mouseenter", update);
    node.addEventListener("focus", update);
    node.addEventListener("click", update);
  });
} catch (e) { console.warn("relation-node setup failed:", e); }

try {
  document.querySelectorAll(".route-node").forEach((node) => {
    const update = () => setRouteDetail(node.dataset.route);
    node.addEventListener("mouseenter", update);
    node.addEventListener("focus", update);
    node.addEventListener("click", update);
  });
} catch (e) { console.warn("route-node setup failed:", e); }

try {
document.querySelectorAll(".stress-component-demo").forEach((demo) => {
  if (demo.querySelector("object[data-svg-diagram]")) return;
  const hint = demo.querySelector("[data-stress-component-hint]");
  const faceLabels = {
    front: "前面",
    top: "上面",
    right: "右侧面"
  };
  const components = {
    positive: {
      front: "\\(\\sigma_{xx}\\)、\\(\\tau_{xy}\\)、\\(\\tau_{xz}\\)",
      top: "\\(\\sigma_{zz}\\)、\\(\\tau_{zx}\\)、\\(\\tau_{zy}\\)",
      right: "\\(\\sigma_{yy}\\)、\\(\\tau_{yx}\\)、\\(\\tau_{yz}\\)"
    },
    negative: {
      front: "\\(-\\sigma_{xx}\\)、\\(-\\tau_{xy}\\)、\\(-\\tau_{xz}\\)",
      top: "\\(-\\sigma_{zz}\\)、\\(-\\tau_{zx}\\)、\\(-\\tau_{zy}\\)",
      right: "\\(-\\sigma_{yy}\\)、\\(-\\tau_{yx}\\)、\\(-\\tau_{yz}\\)"
    }
  };

  function updateHint(face) {
    if (!hint) return;
    if (!face) {
      hint.innerHTML = "移动鼠标到前面、上面或右侧面，查看该面上的三个应力分量。";
      return;
    }
    const sign = demo.dataset.sign === "negative" ? "negative" : "positive";
    const sideText = sign === "negative" ? "负应力" : "正应力";
    hint.innerHTML = `${faceLabels[face]} ${sideText}：${components[sign][face]}`;
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise([hint]).catch(() => {});
    }
  }

  function setActiveFace(face) {
    demo.dataset.activeFace = face || "";
    updateHint(face);
  }

  demo.querySelectorAll(".stress-face-hotspot").forEach((face) => {
    const faceName = face.dataset.face;
    face.addEventListener("mouseenter", () => setActiveFace(faceName));
    face.addEventListener("focus", () => setActiveFace(faceName));
    face.addEventListener("click", () => setActiveFace(faceName));
    face.addEventListener("blur", () => setActiveFace(""));
  });

  demo.querySelector(".stress-component-canvas")?.addEventListener("mouseleave", () => {
    if (!demo.querySelector(".stress-face-hotspot:focus")) {
      setActiveFace("");
    }
  });

  demo.querySelectorAll("[data-stress-sign]").forEach((button) => {
    button.addEventListener("click", () => {
      demo.dataset.sign = button.dataset.stressSign || "positive";
      demo.querySelectorAll("[data-stress-sign]").forEach((item) => {
        item.classList.toggle("is-active", item === button);
      });
      updateHint(demo.dataset.activeFace);
    });
  });
});
} catch (e) { console.warn("stress-component-demo setup failed:", e); }

function setupKnowledgeGraphs() {
  return Array.from(document.querySelectorAll("[data-knowledge-graph]")).map((container) =>
    CourseGraph.mount(container, CourseGraphData)
  );
}

function setupCompatibilityDemos() {
  document.querySelectorAll("[data-compatibility-demo]").forEach((demo) => {
    const slider = demo.querySelector("[data-compatibility-offset]");
    const numberInput = demo.querySelector("[data-compatibility-number]");
    const note = demo.querySelector("[data-compatibility-note]");
    const cellB = demo.querySelector("[data-cell='b']");
    const cellD = demo.querySelector("[data-cell='d']");
    const gap = demo.querySelector("[data-gap-line]");
    if (!slider || !numberInput || !note || !cellB || !cellD || !gap) return;

    function render(rawValue, source) {
      const min = Number(slider.min);
      const max = Number(slider.max);
      const offset = Math.max(min, Math.min(max, Number.isFinite(rawValue) ? rawValue : Number(slider.value)));
      slider.value = String(offset);
      if (source !== "draft") numberInput.value = String(offset);
      const dy = offset * 0.52;
      cellB.setAttribute("points", `220,${70 - dy} 320,${70 - dy} 320,${160 - dy} 220,${160 - dy}`);
      cellD.setAttribute("points", `220,${160 + dy} 320,${160 + dy} 320,${250 + dy} 220,${250 + dy}`);
      gap.setAttribute("stroke-width", offset > 0 ? "3.2" : "0");
      note.textContent = offset > 0
        ? "共享边界上的位移不一致，当前拼放不连续；这不等于块内零应变场不协调。"
        : "共享边界连续，各块能够拼合。";
    }

    slider.addEventListener("input", () => render(Number(slider.value), "slider"));
    numberInput.addEventListener("input", () => {
      if (numberInput.value.trim() !== "") render(Number(numberInput.value), "draft");
    });
    numberInput.addEventListener("blur", () => render(Number(numberInput.value), "sync"));
    numberInput.addEventListener("change", () => render(Number(numberInput.value), "sync"));
    demo.querySelector("[data-compatibility-reset]")?.addEventListener("click", () => render(0, "reset"));
    render(Number(slider.value), "sync");
  });
}

try {
  setupCompatibilityDemos();
} catch (e) {
  console.warn("chapter 3 strain demos setup failed:", e);
}

const sectionLinks = Array.from(document.querySelectorAll(".docs-sidebar a[href^='#'], .section-toc a[href^='#']"));
const linkedSectionIds = new Set(sectionLinks.map((link) => link.getAttribute("href").slice(1)));
const linkedSections = Array.from(document.querySelectorAll(".doc-section[id]"))
  .filter((section) => linkedSectionIds.has(section.id));
const pageMinimaps = Array.from(document.querySelectorAll(".page-minimap"));
pageMinimaps.forEach((minimap) => {
  minimap.querySelectorAll("a[href^='#']").forEach((link) => {
    link.dataset.label = link.textContent.trim();
  });
});
const knowledgeGraphControllers = setupKnowledgeGraphs();
const topbarChapterTitle = document.querySelector(".docs-brand strong");
const chapterTwoSectionIds = new Set([
  "stress-intro",
  "appendix-tensor",
  "force-stress",
  "equilibrium",
  "stress-boundary",
  "cauchy",
  "transform",
  "principal",
  "max-shear",
  "octahedral",
  "deviatoric",
  "body-force",
  "surface-force",
  "internal-force",
  "surface-force-vs-stress",
  "stress-components-sign",
  "equilibrium-purpose",
  "differential-element",
  "cauchy-application",
  "oblique-plane-traction",
  "oblique-normal-stress",
  "oblique-shear-stress",
  "direction-cosines",
  "stress-transform-formula",
  "principal-characteristic-equation",
  "stress-invariants",
  "principal-example",
  "principal-properties",
  "shear-on-arbitrary-plane",
  "max-shear-example",
  "octahedral-geometry",
  "octahedral-stress-decomposition",
  "von-mises-relation",
  "octahedral-example",
  "mean-stress",
  "spherical-deviatoric-decomposition",
  "spherical-stress-tensor",
  "deviatoric-stress-tensor",
  "volume-shape-change",
  "deviatoric-trace-zero",
  "deviatoric-invariants",
  "deviatoric-example"
]);
const chapterThreeSectionIds = new Set([
  "strain-intro",
  "displacement-strain",
  "strain-components",
  "strain-rate",
  "principal-strain",
  "compatibility",
  "strain-summary",
  "rigid-motion",
  "true-deformation",
  "normal-strain",
  "shear-strain",
  "geometric-equations",
  "displacement-gradient",
  "rotation-tensor",
  "strain-rate-meaning",
  "principal-strain-equation",
  "strain-invariants",
  "deviatoric-strain",
  "plane-compatibility",
  "compatibility-tensor",
  "compatibility-meaning",
  "strain-exercises"
]);
const sidebarChapters = Array.from(document.querySelectorAll(".docs-sidebar .sidebar-chapter"));

function openOnlySidebarChapter(targetChapter) {
  if (!targetChapter) return;
  sidebarChapters.forEach((chapter) => {
    chapter.open = chapter === targetChapter;
  });
}

sidebarChapters.forEach((chapter) => {
  chapter.addEventListener("toggle", () => {
    if (chapter.open) {
      openOnlySidebarChapter(chapter);
    }
  });
});

function updateCurrentChapter(id) {
  if (topbarChapterTitle) {
    topbarChapterTitle.textContent = document.body.classList.contains("tensor-appendix-page")
      ? "附录 A 张量运算基础"
      : document.body.classList.contains("polar-page")
      ? "第 6 章 平面问题的极坐标解法"
      : document.body.classList.contains("cartesian-page")
      ? "第 5 章 平面问题的直角坐标解法"
      : document.body.classList.contains("hooke-page")
      ? "第 4 章 本构关系"
      : chapterThreeSectionIds.has(id)
      ? "第 3 章 应变与几何方程"
      : chapterTwoSectionIds.has(id)
        ? "第 2 章 应力与平衡微分方程"
        : "第 1 章 绪论";
  }

  const activeLink = sectionLinks.find((link) => link.getAttribute("href") === `#${id}`);
  const activeChapter = activeLink?.closest(".sidebar-chapter");
  if (activeChapter) {
    openOnlySidebarChapter(activeChapter);
  }
}

function setActiveSection(id) {
  const hash = `#${id}`;
  sectionLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === hash);
  });
  knowledgeGraphControllers.forEach((controller) => controller.setActive(id));
  updateCurrentChapter(id);
}

function syncActiveSection() {
  if (!linkedSections.length) return;

  const offset = 118;
  let activeSection = linkedSections[0];
  linkedSections.forEach((section) => {
    if (section.getBoundingClientRect().top <= offset) {
      activeSection = section;
    }
  });

  setActiveSection(activeSection.id);
  updatePageMinimaps();
}

function updatePageMinimaps() {
  const article = document.querySelector(".doc-article");
  if (!article || !pageMinimaps.length || !linkedSections.length) return;

  const articleTop = article.getBoundingClientRect().top + window.scrollY;
  const articleHeight = Math.max(article.offsetHeight, 1);
  const viewportTop = window.scrollY + 76 - articleTop;
  const viewportBottom = window.scrollY + window.innerHeight - 60 - articleTop;

  pageMinimaps.forEach((minimap) => {
    const trackTop = 52;
    const trackBottom = 16;
    const trackHeight = Math.max(minimap.clientHeight - trackTop - trackBottom, 120);
    const clampedTop = Math.max(0, Math.min(articleHeight, viewportTop));
    const clampedBottom = Math.max(clampedTop + 1, Math.min(articleHeight, viewportBottom));

    minimap.style.setProperty("--mini-track-top", `${trackTop}px`);
    minimap.style.setProperty("--mini-track-bottom", `${trackBottom}px`);
    minimap.style.setProperty("--mini-viewport-top", `${trackTop + (clampedTop / articleHeight) * trackHeight}px`);
    minimap.style.setProperty("--mini-viewport-height", `${Math.max(26, ((clampedBottom - clampedTop) / articleHeight) * trackHeight)}px`);

    minimap.querySelectorAll("a[href^='#']").forEach((link, index) => {
      const section = document.querySelector(link.getAttribute("href"));
      if (!section) return;

      const sectionTop = section.getBoundingClientRect().top + window.scrollY - articleTop;
      const sectionHeight = Math.max(section.offsetHeight, 48);
      const top = trackTop + (Math.max(0, sectionTop) / articleHeight) * trackHeight;
      const height = Math.max(5, (sectionHeight / articleHeight) * trackHeight - 2);
      const width = 56 + ((index * 17) % 36);

      link.style.top = `${top}px`;
      link.style.height = `${height}px`;
      link.style.setProperty("--mini-line-width", `${width}%`);
    });
  });
}

if ("IntersectionObserver" in window && linkedSections.length) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    setActiveSection(visible.target.id);
  }, {
    rootMargin: "-18% 0px -68% 0px",
    threshold: [0.08, 0.2, 0.4]
  });

  linkedSections.forEach((section) => observer.observe(section));
}

window.addEventListener("scroll", syncActiveSection, { passive: true });
window.addEventListener("resize", updatePageMinimaps);
window.addEventListener("load", syncActiveSection, { once: true });
window.addEventListener("hashchange", () => {
  window.setTimeout(syncActiveSection, 120);
});
window.setTimeout(() => {
  syncActiveSection();
  updatePageMinimaps();
}, 240);

sectionLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const id = link.getAttribute("href").slice(1);
    window.setTimeout(() => setActiveSection(id), 80);
  });
});

/* ============ AI Chat ============ */
(function() {
  let apiKey = "";
  const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
  const MODEL = "deepseek-v4-flash";

  const SYSTEM_PROMPT = (window.COURSE_CONTENT && window.COURSE_CONTENT.aiSystemPrompt) || "你是本课程的 AI 助教，请准确、简洁地回答与课程内容相关的问题。";

  let messages = [{ role: "system", content: SYSTEM_PROMPT }];
  let isLoading = false;

  const fab = document.getElementById("aiChatFab");
  const panel = document.getElementById("aiChatPanel");
  const closeBtn = document.getElementById("aiChatClose");
  const msgContainer = document.getElementById("aiChatMessages");
  const welcomeHtml = msgContainer ? msgContainer.innerHTML : "";
  const input = document.getElementById("aiChatInput");
  const sendBtn = document.getElementById("aiChatSend");
  const tip = document.getElementById("aiChatTip");

  if (!fab || !panel) return;

  /* --- API Key management --- */
  const keySection = document.getElementById("aiKeySection");
  const keyInput = document.getElementById("aiKeyInput");
  const keyConfirm = document.getElementById("aiKeyConfirm");
  const keyChange = document.getElementById("aiKeyChange");
  const chatInputWrap = panel.querySelector(".ai-chat-input-wrap");
  const disclaimer = panel.querySelector(".ai-disclaimer");

  function showKeyInput() {
    if (keySection) keySection.style.display = "flex";
    if (chatInputWrap) chatInputWrap.style.display = "none";
    if (disclaimer) disclaimer.style.display = "none";
    if (keyChange) keyChange.style.display = "none";
    if (keyInput) setTimeout(function() { keyInput.focus(); }, 100);
  }

  function hideKeyInput() {
    if (keySection) keySection.style.display = "none";
    if (chatInputWrap) chatInputWrap.style.display = "flex";
    if (disclaimer) disclaimer.style.display = "";
    if (keyChange) keyChange.style.display = "";
  }

  function setApiKey() {
    var val = keyInput ? keyInput.value.trim() : "";
    if (!val) return;
    apiKey = val;
    if (keyInput) keyInput.value = "";
    hideKeyInput();
    if (input) input.focus();
  }

  if (keyConfirm) {
    keyConfirm.addEventListener("click", setApiKey);
  }
  if (keyInput) {
    keyInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        setApiKey();
      }
    });
  }
  if (keyChange) {
    keyChange.addEventListener("click", function() {
      apiKey = "";
      // Reset conversation when changing key
      messages = [{ role: "system", content: SYSTEM_PROMPT }];
      if (msgContainer) {
        msgContainer.innerHTML = welcomeHtml;
      }
      showKeyInput();
    });
  }

  function togglePanel() {
    panel.classList.toggle("is-open");
    if (tip) tip.classList.toggle("is-hidden", panel.classList.contains("is-open"));
    if (panel.classList.contains("is-open")) {
      if (!apiKey) {
        showKeyInput();
      } else {
        input.focus();
      }
    }
  }

  fab.addEventListener("click", togglePanel);
  closeBtn.addEventListener("click", () => {
    panel.classList.remove("is-open");
    if (tip) tip.classList.remove("is-hidden");
  });

  /* custom resize: drag top-left corner */
  const resizeHandle = panel.querySelector(".ai-resize-handle");
  if (resizeHandle) {
    let resizing = false, startX, startY, startW, startH;
    resizeHandle.addEventListener("mousedown", function(e) {
      e.preventDefault();
      resizing = true;
      startX = e.clientX;
      startY = e.clientY;
      startW = panel.offsetWidth;
      startH = panel.offsetHeight;
      document.body.style.userSelect = "none";
    });
    document.addEventListener("mousemove", function(e) {
      if (!resizing) return;
      const dx = startX - e.clientX;
      const dy = startY - e.clientY;
      panel.style.width = Math.max(340, Math.min(window.innerWidth - 48, startW + dx)) + "px";
      panel.style.height = Math.max(380, Math.min(window.innerHeight * 0.8, startH + dy)) + "px";
    });
    document.addEventListener("mouseup", function() {
      if (resizing) {
        resizing = false;
        document.body.style.userSelect = "";
      }
    });
  }

  function addMessage(role, text) {
    const div = document.createElement("div");
    div.className = "ai-msg " + (role === "user" ? "user" : "bot");
    div.innerHTML = text.replace(/\n/g, "<br>");
    msgContainer.appendChild(div);
    msgContainer.scrollTop = msgContainer.scrollHeight;
    // Re-render MathJax for LaTeX in bot messages
    if (role === "bot" && window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise([div]).catch(function(err) {
        console.warn("MathJax typeset error:", err);
      });
    }
    return div;
  }

  function addLoader() {
    const loader = document.createElement("div");
    loader.className = "ai-chat-loader";
    loader.id = "aiLoader";
    loader.innerHTML = "<span></span><span></span><span></span> <small style='color:#8a959a;font-size:12px;'>思考中…</small>";
    msgContainer.appendChild(loader);
    msgContainer.scrollTop = msgContainer.scrollHeight;
    return loader;
  }

  function removeLoader() {
    const loader = document.getElementById("aiLoader");
    if (loader) loader.remove();
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text || isLoading) return;

    input.value = "";
    addMessage("user", text);
    messages.push({ role: "user", content: text });
    const loader = addLoader();
    isLoading = true;
    sendBtn.disabled = true;

    // Create bot message placeholder for streaming
    const botDiv = document.createElement("div");
    botDiv.className = "ai-msg bot";
    botDiv.id = "aiStreamTarget";
    msgContainer.appendChild(botDiv);
    msgContainer.scrollTop = msgContainer.scrollHeight;

    let fullReply = "";

    try {
      const response = await fetch(DEEPSEEK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + apiKey
        },
        body: JSON.stringify({
          model: MODEL,
          messages: messages,
          stream: true,
          thinking: { "type": "enabled" },
          reasoning_effort: "max"
        })
      });

      if (!response.ok) {
        removeLoader();
        botDiv.remove();
        const errText = await response.text();
        let errMsg = "API 请求失败（状态码 " + response.status + "）";
        try {
          const errJson = JSON.parse(errText);
          if (errJson.error && errJson.error.message) errMsg += "：" + errJson.error.message;
        } catch(e) {}
        addMessage("bot", errMsg);
        isLoading = false;
        sendBtn.disabled = false;
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let hasStartedContent = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices && parsed.choices[0].delta;
            // reasoning_content: thinking chain (not displayed)
            // content: actual response
            if (delta && delta.content !== undefined && delta.content !== null) {
              if (!hasStartedContent) {
                hasStartedContent = true;
                removeLoader();
              }
              fullReply += delta.content;
              botDiv.textContent = fullReply;
              msgContainer.scrollTop = msgContainer.scrollHeight;
            }
          } catch(e) {}
        }
      }

      botDiv.id = "";
      if (!hasStartedContent) removeLoader();
      messages.push({ role: "assistant", content: fullReply });

      // Re-render MathJax after streaming complete
      if (window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise([botDiv]).catch(function(err) {
          console.warn("MathJax typeset error:", err);
        });
      }

      // trim conversation history
      if (messages.length > 12) {
        messages = [messages[0], ...messages.slice(-11)];
      }

    } catch (err) {
      removeLoader();
      botDiv.remove();
      addMessage("bot", "网络请求失败：" + err.message);
    }

    isLoading = false;
    sendBtn.disabled = false;
  }

  sendBtn.addEventListener("click", sendMessage);
  input.addEventListener("keydown", function(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
})();

(function() {
  var trigger = document.getElementById("glossary-continuity");
  var popup = document.getElementById("popup-continuity");
  if (!trigger || !popup) return;

  function positionPopup() {
    var rect = trigger.getBoundingClientRect();
    var popupH = popup.offsetHeight;
    var top = rect.top - popupH - 10;
    if (top < 10) top = rect.bottom + 10;
    var left = rect.left + rect.width / 2 - popup.offsetWidth / 2;
    if (left < 16) left = 16;
    if (left + popup.offsetWidth > window.innerWidth - 16) {
      left = window.innerWidth - popup.offsetWidth - 16;
    }
    popup.style.top = top + "px";
    popup.style.left = left + "px";
  }

  trigger.addEventListener("mouseenter", function() {
    popup.classList.add("is-visible");
    positionPopup();
  });

  trigger.addEventListener("mouseleave", function() {
    popup.classList.remove("is-visible");
  });
})();

// Formula reference tooltip: trigger MathJax on first hover
(function() {
  var refs = document.querySelectorAll(".formula-ref");
  refs.forEach(function(ref) {
    var typesetDone = false;
    ref.addEventListener("mouseenter", function() {
      if (typesetDone) return;
      var tooltip = ref.querySelector(".formula-ref-tooltip");
      if (tooltip && window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise([tooltip]).catch(function() {});
        typesetDone = true;
      }
    }, { once: false });
  });
})();

// 手机屏幕：章节目录收起为一个“目录”按钮，点击展开；点目录中的链接后自动收起（1.4 补充）
(() => {
  const sidebar = document.querySelector(".docs-sidebar");
  if (!sidebar || document.querySelector(".docs-toc-toggle")) return;
  const narrow = window.matchMedia("(max-width: 760px)");
  const current = sidebar.querySelector("a.is-active, a[aria-current]");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "docs-toc-toggle";
  button.setAttribute("aria-controls", "docs-sidebar");
  sidebar.id = sidebar.id || "docs-sidebar";
  const label = () => {
    const active = sidebar.querySelector("a.is-active, a[aria-current]") || current;
    button.textContent = "目录" + (active ? "：" + active.textContent.trim() : "");
  };
  const set = open => {
    sidebar.classList.toggle("is-collapsed", !open);
    button.setAttribute("aria-expanded", String(open));
    label();
  };
  button.addEventListener("click", () => set(sidebar.classList.contains("is-collapsed")));
  sidebar.addEventListener("click", e => { if (narrow.matches && e.target.closest("a")) set(false); });
  sidebar.before(button);
  set(!narrow.matches);
  narrow.addEventListener("change", e => set(!e.matches));
  // 滚动时目录高亮变化，按钮上的当前小节随之更新
  new MutationObserver(label).observe(sidebar, { subtree: true, attributes: true, attributeFilter: ["class", "aria-current"] });
})();
