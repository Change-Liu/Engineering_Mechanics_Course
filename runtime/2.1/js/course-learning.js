(function () {
  "use strict";
  const fab = document.getElementById("aiChatFab");
  const topbar = document.querySelector(".docs-topbar");
  if (fab && topbar) topbar.append(fab);

  // Keep a complete desktop experiment below the sticky header on entry.
  document.querySelectorAll('.timeline-workspace, [data-bar-lab], .lesson-lab').forEach(workspace => {
    workspace.addEventListener('focusin', event => {
      if (workspace.contains(event.relatedTarget)) return;
      requestAnimationFrame(() => {
        const rect = workspace.getBoundingClientRect();
        const top = (topbar?.getBoundingClientRect().bottom || 0) + 16;
        if (rect.height > innerHeight - top - 16) return;
        if (rect.top < top || rect.bottom > innerHeight - 16) {
          window.scrollBy({ top: rect.top - top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
      });
    });
  });

  function registerLab(lab, render) {
    const inputs = Array.from(lab.querySelectorAll("input[type=number]"));
    function update() {
      const valid = inputs.every(input => input.value.trim() !== "" && input.validity.valid && Number.isFinite(input.valueAsNumber));
      lab.dataset.invalid = String(!valid);
      inputs.forEach(input => input.setAttribute("aria-invalid", String(input.value.trim() === "" || !input.validity.valid)));
      render(valid ? Object.fromEntries(inputs.map(input => [input.name, input.valueAsNumber])) : null);
    }
    lab.addEventListener("input", update);
    lab.querySelector("[data-lab-reset]").addEventListener("click", () => {
      inputs.forEach(input => { input.value = input.defaultValue; });
      update();
    });
    update();
  }
  function fixed(value, digits = 2) {
    return (Math.abs(value) < 1e-9 ? 0 : value).toFixed(digits);
  }
  const bar = document.querySelector("[data-bar-lab]");
  if (bar) registerLab(bar, values => {
    const result = values && CourseMath.barResponse(values.force, values.length, values.area, values.modulus);
    const feedback = bar.querySelector("[data-bar-feedback]");
    bar.querySelectorAll("[data-bar-result]").forEach(output => {
      const key = output.dataset.barResult;
      output.textContent = result ? key === "strain" ? fixed(result.strain * 1e6, 1) + " με" : fixed(result[key], key === "extension" ? 3 : 2) + (key === "stress" ? " MPa" : " mm") : "待输入";
    });
    const shape = bar.querySelector("[data-bar-shape]");
    const forceArrow = bar.querySelector("[data-bar-force]");
    if (!result) {
      shape.setAttribute("visibility", "hidden");
      forceArrow.setAttribute("visibility", "hidden");
      feedback.textContent = "请填写范围内的数值：F 为 0–100 kN，L 为 100–5000 mm，A 为 100–5000 mm²，E 为 10–300 GPa。";
      return;
    }
    shape.removeAttribute("visibility");
    const scale = result.strain > 0 ? Math.min(2000, .25 / result.strain) : 2000;
    bar.querySelector("[data-bar-scale]").textContent = fixed(scale, 1);
    const width = 360 * (1 + result.strain * scale);
    shape.setAttribute("width", width.toFixed(2));
    forceArrow.setAttribute("d", `M${114 + width} 147h42`);
    forceArrow.setAttribute("visibility", values.force === 0 ? "hidden" : "visible");
    feedback.textContent = result.strain > .01
      ? "当前线应变已超过 1%，线性小变形近似可能不合适。此处只给出线弹性模型的计算值，是否超出弹性范围还需材料强度数据。"
      : `单位换算后，F/A = ${fixed(result.stress)} MPa；由材料关系得到应变，再乘以原长得到伸长量。1 με = 10⁻⁶；仅改变原长不会改变本例的应力和应变。`;
  });
  const deviator = document.querySelector("[data-deviator-lab]");
  if (deviator) registerLab(deviator, values => {
    const result = values && CourseMath.principalMeasures([values.a, values.b, values.c], values.shift);
    deviator.querySelectorAll("[data-stress-result]").forEach(output => {
      const key = output.dataset.stressResult;
      output.textContent = result ? fixed(result[key]) + (key === "j2" ? " MPa²" : " MPa") : "待输入";
    });
    deviator.querySelectorAll("[data-stress-bar]").forEach(mark => {
      const index = Number(mark.dataset.stressBar);
      const value = result ? result.principal[index] : 0;
      mark.style.left = `${50 + Math.min(0, value) / 10}%`;
      mark.style.width = `${Math.abs(value) / 10}%`;
      mark.style.background = value < 0 ? "#c62c30" : "#0379b3";
      deviator.querySelector(`[data-stress-value="${index}"]`).textContent = result ? fixed(value, 0) + " MPa" : "待输入";
    });
    deviator.querySelector("[data-stress-feedback]").textContent = !result
      ? "请填写范围内的数值：三个主应力值为 −300–300 MPa，等值叠加量为 −200–200 MPa。"
      : result.j2 < 1e-9
        ? "三个主应力相等，偏应力为零：任意截面都没有剪应力。平均应力可以非零，而最大剪应力和等效应力均为零。"
        : `偏主应力为 ${result.deviator.map(value => fixed(value)).join("、")} MPa，其和为零。只改变 q 时，平均应力随之改变，但这三个偏主应力和所有剪应力度量保持不变。`;
  });

  // Preserve tagged equations at their intrinsic width, with local scrolling on narrow screens.
  function sizeEquations() {
    document.querySelectorAll('.doc-article mjx-container[display="true"] > svg').forEach(svg => {
      const minWidth = svg.style.minWidth;
      if (minWidth) svg.style.setProperty("--equation-width", minWidth);
    });
  }
  // 行内公式后紧跟的标点（，。；：、）！？）与公式包在一起，避免标点被单独挤到下一行
  function keepPunctuation() {
    const PUNCT = /^\s*[，。；：、）！？,.;:)!?]+/;
    document.querySelectorAll('.doc-article mjx-container:not([display="true"])').forEach(m => {
      const next = m.nextSibling;
      if (!next || next.nodeType !== 3 || m.parentElement.classList.contains("math-nobreak")) return;
      const hit = next.data.match(PUNCT);
      if (!hit) return;
      const wrap = document.createElement("span");
      wrap.className = "math-nobreak";
      m.replaceWith(wrap);
      wrap.append(m, document.createTextNode(hit[0].trim()));
      next.data = next.data.slice(hit[0].length);
    });
  }
  function afterMath() { sizeEquations(); keepPunctuation(); }
  if (window.MathJax?.startup?.promise) window.MathJax.startup.promise.then(afterMath);
  else window.addEventListener("load", afterMath, { once: true });
})();
