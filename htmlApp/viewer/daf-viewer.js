/**
 * DafViewer — paint anchors-method layout; host owns text + chrome.
 *
 * Usage:
 *   const viewer = DafViewer.mount(el, {
 *     pageUrl: 'pages/chullin-84a.json',
 *     fontsBase: 'fonts/',
 *     // optional: replace any section's lines by sourceIndex
 *     text: { main: ['…'], rashi: ['…'], tosafot: ['…'] },
 *     onLineClick(line, ev) {},
 *   });
 *   viewer.setText({ main: [...] });
 *   viewer.destroy();
 */
(function (global) {
  "use strict";

  const FONT_FACES = [
    { family: "Vilna", file: "Mekorot-Vilna.ttf", weight: "400" },
    { family: "Vilna", file: "Mekorot-Vilna-Bold.ttf", weight: "700" },
    { family: "Rashi", file: "Mekorot-Rashi.ttf", weight: "400" },
  ];

  let fontsInjectedFor = null;

  function injectFonts(fontsBase) {
    const base = fontsBase.endsWith("/") ? fontsBase : fontsBase + "/";
    if (fontsInjectedFor === base) return;
    const style = document.createElement("style");
    style.setAttribute("data-daf-fonts", base);
    style.textContent = FONT_FACES.map(
      (f) =>
        `@font-face{font-family:${f.family};src:url('${base}${f.file}');font-weight:${f.weight};font-display:block}`
    ).join("\n");
    document.head.appendChild(style);
    fontsInjectedFor = base;
  }

  async function prepareFonts(fontsBase) {
    injectFonts(fontsBase || "fonts/");
    if (!document.fonts || !document.fonts.load) return;
    await Promise.all([
      document.fonts.load("400 15px Vilna"),
      document.fonts.load("700 15px Vilna"),
      document.fonts.load("400 10.5px Rashi"),
    ]);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hebrewLettersOnly(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0591-\u05c7]/g, "")
      .replace(/[^\u05d0-\u05ea]/g, "");
  }

  function talmudMarkerKind(value, nextValue = "", options = {}) {
    const word = hebrewLettersOnly(value);
    if (word === "מתני") {
      // House rule: only an explicitly punctuated מתני׳ is a Mishnah heading.
      // A bare מתני is enlarged only when its exact page box carries a reviewed
      // local override; this avoids changing unrelated occurrences site-wide.
      return /[׳'’]/.test(String(value || "")) || options.allowBareMishna
        ? "mishna"
        : "";
    }
    if (word === "גמ") return "gemara";
    return "";
  }

  function isHadranTitle(value) {
    return hebrewLettersOnly(value).startsWith("הדרןעלך");
  }

  function restoreTalmudPunctuation(raw) {
    const parts = String(raw || "").split(/(\s+)/);
    return parts
      .map((part, index) => {
        if (!part || /^\s+$/.test(part) || /[׳״'"]/.test(part)) return part;
        const letters = hebrewLettersOnly(part);
        const nextPart = parts.slice(index + 1).find(candidate => candidate && !/^\s+$/.test(candidate)) || "";
        if (letters === "מתני" && !talmudMarkerKind(part, nextPart)) return part;
        if (["ה", "מתני", "גמ", "וכו", "וגו"].includes(letters)) {
          return part.replace(
            /([א-ת][\u0591-\u05c7]*)(?=[^א-ת\u0591-\u05c7]*$)/,
            "$1׳"
          );
        }
        if (letters === "ויו") {
          const positions = [];
          for (let index = 0; index < part.length; index += 1) {
            if (/[א-ת]/.test(part[index])) positions.push(index);
          }
          if (positions.length === 3) {
            return part.slice(0, positions[2]) + "״" + part.slice(positions[2]);
          }
        }
        return part;
      })
      .join("");
  }

  /** HebrewBooks bold markers `{word}` → <b>word</b> */
  function rawToHtml(raw, allowTalmudMarkers = true, options = {}) {
    if (raw == null) return "";
    const parts = restoreTalmudPunctuation(raw).split(/(\s+)/);
    let visibleWordIndex = 0;
    return parts
      .map((part, index) => {
        const escaped = escapeHtml(part);
        const isWhitespace = /^\s+$/.test(part);
        const emphasizeChapterOpening = allowTalmudMarkers
          && options.emphasizeChapterOpening
          && !isWhitespace
          && visibleWordIndex < 2;
        if (!isWhitespace) visibleWordIndex += 1;
        const nextPart = parts.slice(index + 1).find(candidate => candidate && !/^\s+$/.test(candidate)) || "";
        const kind = allowTalmudMarkers ? talmudMarkerKind(part, nextPart, options) : "";
        if (kind) return `<span class="daf-talmud-marker daf-talmud-marker--${kind}">${escaped}</span>`;
        if (emphasizeChapterOpening) return `<span class="daf-chapter-opening-title">${escaped}</span>`;
        return escaped;
      })
      .join("")
      .replace(/\{/g, "<b>")
      .replace(/\}/g, "</b>");
  }

  function mergeText(pageText, override) {
    const out = {
      main: (pageText && pageText.main) || [],
      rashi: (pageText && pageText.rashi) || [],
      tosafot: (pageText && pageText.tosafot) || [],
    };
    if (!override) return out;
    for (const sec of ["main", "rashi", "tosafot"]) {
      if (Array.isArray(override[sec])) out[sec] = override[sec];
    }
    return out;
  }

  function lineHtml(box, textBySection) {
    const arr = textBySection[box.section] || [];
    const raw = arr[box.sourceIndex];
    if (raw == null || raw === "") return "";
    return rawToHtml(raw, box.section === "main", {
      allowBareMishna: box.forceBareMishnaMarker === true,
      emphasizeChapterOpening: box.emphasizeChapterOpening === true,
    });
  }

  function alignCss(alignment) {
    if (alignment === "center") return "text-align:center";
    if (alignment === "left") return "text-align:left";
    if (alignment === "right") return "text-align:right";
    return "text-align:justify;text-align-last:justify";
  }

  function textMeasure(fontSize, family) {
    if (typeof document !== "undefined") {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (context) {
        context.font = `${fontSize}px ${family || "serif"}`;
        return value => context.measureText(String(value || "").replace(/[{}]/g, "")).width;
      }
    }
    return value => {
      const text = String(value || "");
      if (/^\s+$/.test(text)) return fontSize * 0.25 * text.length;
      return hebrewLettersOnly(text).length * fontSize * 0.58;
    };
  }

  function reflowMainRun(lines, boxes, typography, fit) {
    if (!lines.length) return [];
    const tokens = lines.join(" ").trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return lines.map(() => "");

    const fontSize = typography.size || 15;
    const family = typography.family || "Vilna";
    const measure = textMeasure(fontSize, family);
    const spaceWidth = measure(" ");
    const naturalWidth = tokens.reduce(
      (total, token, index) => total + measure(token) + (index ? spaceWidth : 0),
      0
    );
    const availableWidth = boxes.reduce((total, box) => total + box.width, 0);
    const tokenWidths = tokens.map(
      (token, index) => measure(token) + (index ? spaceWidth : 0)
    );
    const output = [];
    let tokenIndex = 0;
    let consumedWidth = 0;
    let consumedCapacity = 0;

    boxes.forEach((box, lineIndex) => {
      const remainingLines = boxes.length - lineIndex - 1;
      if (lineIndex === boxes.length - 1) {
        output.push(tokens.slice(tokenIndex).join(" "));
        tokenIndex = tokens.length;
        return;
      }

      consumedCapacity += box.width;
      const targetWidth = naturalWidth * consumedCapacity / Math.max(1, availableWidth);
      const selected = [];
      while (tokenIndex < tokens.length) {
        const remainingTokens = tokens.length - tokenIndex;
        if (selected.length && remainingTokens <= remainingLines) break;
        const addition = tokenWidths[tokenIndex];
        const nextWidth = consumedWidth + addition;
        if (selected.length && nextWidth > targetWidth) {
          const distanceWithout = Math.abs(targetWidth - consumedWidth);
          const distanceWith = Math.abs(nextWidth - targetWidth);
          if (distanceWithout <= distanceWith) break;
        }
        selected.push(tokens[tokenIndex]);
        consumedWidth = nextWidth;
        tokenIndex += 1;
      }
      if (!selected.length && tokenIndex < tokens.length) {
        selected.push(tokens[tokenIndex]);
        consumedWidth += tokenWidths[tokenIndex];
        tokenIndex += 1;
      }
      output.push(selected.join(" "));
    });

    const lineWidth = value => {
      const words = String(value || "").trim().split(/\s+/).filter(Boolean);
      return words.reduce(
        (total, word, index) => total + measure(word) + (index ? spaceWidth : 0),
        0
      );
    };

    // Whole words sometimes leave a visibly sparse line. Prefer a slightly
    // smaller neighbouring line over stretched inter-word gaps.
    for (let index = 0; index < output.length - 1; index += 1) {
      const currentWords = output[index].split(/\s+/).filter(Boolean);
      const nextWords = output[index + 1].split(/\s+/).filter(Boolean);
      if (lineWidth(output[index]) >= boxes[index].width * 0.82 || nextWords.length < 2) continue;
      const moved = nextWords[0];
      const candidate = [...currentWords, moved].join(" ");
      const remaining = nextWords.slice(1).join(" ");
      if (
        lineWidth(candidate) <= boxes[index].width * 1.14 &&
        lineWidth(remaining) >= boxes[index + 1].width * 0.72
      ) {
        output[index] = candidate;
        output[index + 1] = remaining;
      }
    }

    const lastIndex = output.length - 1;
    while (lastIndex > 0 && lineWidth(output[lastIndex]) < boxes[lastIndex].width * 0.78) {
      const previousWords = output[lastIndex - 1].split(/\s+/).filter(Boolean);
      const lastWords = output[lastIndex].split(/\s+/).filter(Boolean);
      if (previousWords.length < 3) break;
      const moved = previousWords.at(-1);
      const previous = previousWords.slice(0, -1).join(" ");
      const last = [moved, ...lastWords].join(" ");
      if (lineWidth(previous) < boxes[lastIndex - 1].width * 0.72) break;
      output[lastIndex - 1] = previous;
      output[lastIndex] = last;
    }

    return output;
  }

  function markedTokens(lines) {
    const tokens = [];
    let bold = false;
    String(lines.join(" "))
      .split(/([{}])/)
      .forEach(part => {
        if (part === "{") {
          bold = true;
          return;
        }
        if (part === "}") {
          bold = false;
          return;
        }
        part.split(/\s+/).filter(Boolean).forEach(text => tokens.push({ text, bold }));
      });
    return tokens;
  }

  function serializeMarkedLine(tokens) {
    const groups = [];
    tokens.forEach(token => {
      const last = groups.at(-1);
      if (last && last.bold === token.bold) last.words.push(token.text);
      else groups.push({ bold: token.bold, words: [token.text] });
    });
    return groups.map(group => {
      const text = group.words.join(" ");
      return group.bold ? `{${text}}` : text;
    }).join(" ");
  }

  function reflowMarkedRun(lines, boxes, typography) {
    const tokens = markedTokens(lines);
    if (!tokens.length) return lines.map(() => "");
    const fontSize = typography.size || 10.5;
    const family = typography.family || "Rashi";
    const measure = textMeasure(fontSize, family);
    const spaceWidth = measure(" ");
    const tokenWidths = tokens.map(
      (token, index) => measure(token.text) + (index ? spaceWidth : 0)
    );
    const naturalWidth = tokenWidths.reduce((sum, width) => sum + width, 0);
    const availableWidth = boxes.reduce((sum, box) => sum + box.width, 0);
    const tokenLines = [];
    let tokenIndex = 0;
    let consumedWidth = 0;
    let consumedCapacity = 0;

    boxes.forEach((box, lineIndex) => {
      const remainingLines = boxes.length - lineIndex - 1;
      if (lineIndex === boxes.length - 1) {
        tokenLines.push(tokens.slice(tokenIndex));
        tokenIndex = tokens.length;
        return;
      }
      consumedCapacity += box.width;
      const targetWidth = naturalWidth * consumedCapacity / Math.max(1, availableWidth);
      const selected = [];
      while (tokenIndex < tokens.length) {
        const remainingTokens = tokens.length - tokenIndex;
        if (selected.length && remainingTokens <= remainingLines) break;
        const nextWidth = consumedWidth + tokenWidths[tokenIndex];
        if (selected.length && nextWidth > targetWidth) {
          const without = Math.abs(targetWidth - consumedWidth);
          const withNext = Math.abs(nextWidth - targetWidth);
          if (without <= withNext) break;
        }
        selected.push(tokens[tokenIndex]);
        consumedWidth = nextWidth;
        tokenIndex += 1;
      }
      if (!selected.length && tokenIndex < tokens.length) {
        selected.push(tokens[tokenIndex]);
        consumedWidth += tokenWidths[tokenIndex];
        tokenIndex += 1;
      }
      tokenLines.push(selected);
    });

    const lineWidth = line => line.reduce(
      (sum, token, index) => sum + measure(token.text) + (index ? spaceWidth : 0),
      0
    );
    for (let index = 0; index < tokenLines.length - 1; index += 1) {
      const current = tokenLines[index];
      const next = tokenLines[index + 1];
      if (lineWidth(current) >= boxes[index].width * 0.82 || next.length < 2) continue;
      const candidate = [...current, next[0]];
      const remaining = next.slice(1);
      if (
        lineWidth(candidate) <= boxes[index].width * 1.14 &&
        lineWidth(remaining) >= boxes[index + 1].width * 0.72
      ) {
        tokenLines[index] = candidate;
        tokenLines[index + 1] = remaining;
      }
    }

    return tokenLines.map(serializeMarkedLine);
  }

  function repairCommentaryTransitions(layout) {
    const repaired = layout.map(box => ({ ...box }));
    const mainBoxes = repaired
      .filter(box => box.section === "main" && ["body", "chapter-marker"].includes(box.role))
      .sort((a, b) => a.y - b.y);
    if (!mainBoxes.length) return repaired;

    // A one-line narrow island between two identical wider Gemara bands is a
    // segment-classification error, not an intentional return to three columns.
    const mainSegmentCounts = mainBoxes.reduce((counts, box) => {
      counts.set(box.segmentId, (counts.get(box.segmentId) || 0) + 1);
      return counts;
    }, new Map());
    for (let index = 1; index < mainBoxes.length - 1; index += 1) {
      const previous = mainBoxes[index - 1];
      const current = mainBoxes[index];
      const next = mainBoxes[index + 1];
      const neighboursMatch =
        Math.abs(previous.x - next.x) < 0.01 &&
        Math.abs(previous.width - next.width) < 0.01;
      const currentDiffers =
        Math.abs(current.x - previous.x) > 0.01 ||
        Math.abs(current.width - previous.width) > 0.01;
      if (
        neighboursMatch &&
        currentDiffers &&
        mainSegmentCounts.get(current.segmentId) === 1
      ) {
        current.x = previous.x;
        current.width = previous.width;
        current.band = previous.band;
        current.alignment = previous.alignment;
      }
    }

    const mainBottom = Math.max(...mainBoxes.map(box => box.y + box.height));
    const mainStart = Math.min(...mainBoxes.map(box => box.y));
    const commentaryBySection = new Map();

    for (const section of ["rashi", "tosafot"]) {
      const sectionBoxes = repaired
        .filter(box => box.section === section && ["body", "chapter-marker"].includes(box.role))
        .sort((a, b) => a.sourceIndex - b.sourceIndex);
      commentaryBySection.set(section, sectionBoxes);

      // A single full-width line followed immediately by a half-page band is
      // a transition misclassification: it steals the other commentary's row.
      sectionBoxes.forEach((box, index) => {
        const next = sectionBoxes[index + 1];
        if (
          box.width >= 500 &&
          next &&
          next.width > 150 &&
          next.width < 500 &&
          box.segmentId !== next.segmentId
        ) {
          box.x = next.x;
          box.width = next.width;
          box.band = next.band;
        }
      });

      // Mixed 14px/17px transition grids can also make consecutive bands in
      // the same commentary overlap vertically. Keep their reading order.
      for (let index = 1; index < sectionBoxes.length; index += 1) {
        const previous = sectionBoxes[index - 1];
        const current = sectionBoxes[index];
        const horizontal =
          Math.min(previous.x + previous.width, current.x + current.width) -
          Math.max(previous.x, current.x);
        const previousBottom = previous.y + previous.height;
        if (horizontal <= 0.01 || current.y >= previousBottom) continue;
        const shift = previousBottom - current.y;
        for (let later = index; later < sectionBoxes.length; later += 1) {
          sectionBoxes[later].y += shift;
        }
      }
    }

    const transitions = [];
    commentaryBySection.forEach((sectionBoxes, section) => {
      const candidates = sectionBoxes.filter(box => {
        if (box.width <= 150 || box.y < mainStart || box.y > mainBottom + 1) return false;
        if (mainBottom - box.y > 32) return false;
        return mainBoxes.some(main => {
          const horizontal =
            Math.min(box.x + box.width, main.x + main.width) -
            Math.max(box.x, main.x);
          return horizontal > 0.01;
        });
      });
      if (candidates.length) {
        transitions.push({
          section,
          y: Math.min(...candidates.map(box => box.y)),
          boxes: sectionBoxes,
        });
      }
    });

    if (transitions.length) {
      // Commentary columns are independent reading streams. Preserve the first
      // genuine transition rather than delaying it to match the other column;
      // the Gemara grid can be tightened locally when it is the only conflict.
      const targetY = Math.min(...transitions.map(transition => transition.y));
      if (mainBottom > targetY) {
        const lastMain = mainBoxes.reduce((latest, box) =>
          box.y + box.height > latest.y + latest.height ? box : latest
        );
        const segmentBoxes = mainBoxes
          .filter(box => box.segmentId === lastMain.segmentId)
          .sort((a, b) => a.y - b.y);
        const segmentStart = segmentBoxes[0].y;
        const fittedHeight = (targetY - segmentStart) / segmentBoxes.length;
        const minimumHeight = Math.min(...segmentBoxes.map(box => box.height)) * 0.87;
        if (fittedHeight >= minimumHeight) {
          segmentBoxes.forEach((box, index) => {
            box.y = segmentStart + index * fittedHeight;
            box.height = fittedHeight;
          });
        }
      }
    }

    // Decide whether the Gemara may widen only after its final segment has
    // been fitted to the commentary transition. Doing this earlier can make
    // a moved final line invade a newly occupied Rashi/Tosafot half-column.
    const pageLeft = Math.min(...repaired.map(box => box.x));
    const pageRight = Math.max(...repaired.map(box => box.x + box.width));
    const commentaryBoxes = [...commentaryBySection.values()].flat();
    mainBoxes.forEach(box => {
      if (box.width > 250) return;
      const overlapping = commentaryBoxes.filter(commentary =>
        commentary.y < box.y + box.height &&
        commentary.y + commentary.height > box.y
      );
      const leftOccupied = overlapping.some(commentary =>
        commentary.x + commentary.width <= box.x + 0.01
      );
      const rightOccupied = overlapping.some(commentary =>
        commentary.x >= box.x + box.width - 0.01
      );
      if (leftOccupied === rightOccupied) return;
      if (!leftOccupied) {
        box.width += box.x - pageLeft;
        box.x = pageLeft;
      } else {
        box.width = pageRight - box.x;
      }
      box.band = "mid";
    });
    return repaired;
  }

  /**
   * Rewrap expanded/vocalized Gemara text into the existing Vilna-layout slots.
   * Page geometry and source indexes stay stable, so hosts can still map ranges
   * and highlights precisely after reflow.
   */
  function reflowPageData(data) {
    if (!data || !Array.isArray(data.layout) || !Array.isArray(data.text && data.text.main)) {
      return data;
    }
    const repairedLayout = repairCommentaryTransitions(data.layout);
    const mainBoxes = repairedLayout
      .filter(box => box.section === "main" && ["body", "chapter-marker"].includes(box.role))
      .sort((a, b) => a.sourceIndex - b.sourceIndex);
    if (!mainBoxes.length) return data;

    const original = data.text.main.map(restoreTalmudPunctuation);
    const flowed = original.slice();
    let runStart = 0;

    function flushRun(endExclusive) {
      if (endExclusive <= runStart) return;
      const boxes = mainBoxes.slice(runStart, endExclusive);
      const lines = boxes.map(box => original[box.sourceIndex] || "");
      const replacements = reflowMainRun(
        lines,
        boxes,
        (data.typography && data.typography.main) || {},
        data.fit || {}
      );
      boxes.forEach((box, index) => {
        flowed[box.sourceIndex] = replacements[index] || "";
      });
    }

    mainBoxes.forEach((box, index) => {
      const raw = original[box.sourceIndex] || "";
      if (box.preserveReflowBreakBefore === true && index > runStart) {
        flushRun(index);
        runStart = index;
      }
      if (!isHadranTitle(raw)) return;
      flushRun(index);
      flowed[box.sourceIndex] = raw.trim();
      runStart = index + 1;
    });
    flushRun(mainBoxes.length);

    const flowedCommentary = {};
    for (const section of ["rashi", "tosafot"]) {
      const originalSection = (data.text && data.text[section]) || [];
      const sectionFlowed = originalSection.slice();
      const boxes = repairedLayout
        .filter(box => box.section === section && box.role === "body")
        .sort((a, b) => a.sourceIndex - b.sourceIndex);
      let start = 0;
      const flushSectionRun = endExclusive => {
        if (endExclusive <= start) return;
        const runBoxes = boxes.slice(start, endExclusive);
        const runLines = runBoxes.map(box => originalSection[box.sourceIndex] || "");
        const replacements = reflowMarkedRun(
          runLines,
          runBoxes,
          (data.typography && data.typography[section]) || {}
        );
        runBoxes.forEach((box, index) => {
          sectionFlowed[box.sourceIndex] = replacements[index] || "";
        });
      };
      for (let index = 1; index < boxes.length; index += 1) {
        if (boxes[index].sourceIndex === boxes[index - 1].sourceIndex + 1) continue;
        flushSectionRun(index);
        start = index;
      }
      flushSectionRun(boxes.length);
      flowedCommentary[section] = sectionFlowed;
    }

    const requiredHeight = Math.max(
      (data.page && data.page.height) || 0,
      ...repairedLayout.map(box => box.y + box.height)
    );
    return {
      ...data,
      page: {
        ...data.page,
        height: requiredHeight,
      },
      layout: repairedLayout,
      text: {
        ...data.text,
        main: flowed,
        rashi: flowedCommentary.rashi,
        tosafot: flowedCommentary.tosafot,
      },
    };
  }

  function fitLinesHorizontally(root, fit) {
    const minFontRatio = (fit && fit.minFontRatio) || 0.86;
    const minScaleX = (fit && fit.minScaleX) || 0.92;
    root.querySelectorAll(".daf-viewer__line").forEach((el) => {
      const content = el.querySelector(".daf-viewer__line-content");
      if (!content) return;
      const base = parseFloat(el.dataset.baseFontSize || getComputedStyle(el).fontSize);
      const sectionMinimum = el.dataset.section === "main" ? 11 : 7.5;
      let size = base;
      const minimum = Math.max(sectionMinimum, base * minFontRatio);
      content.style.fontSize = base + "px";
      content.style.transform = "";
      el.classList.remove("is-font-fitted", "is-horizontally-condensed", "is-fit-limited");
      delete el.dataset.fittedFontSize;
      delete el.dataset.horizontalScale;

      while (content.scrollWidth > el.clientWidth + 0.5 && size > minimum) {
        size -= 0.1;
        if (size < minimum) size = minimum;
        content.style.fontSize = size + "px";
      }

      if (size < base - 0.01) {
        el.classList.add("is-font-fitted");
        el.dataset.fittedFontSize = size.toFixed(1);
      }

      if (content.scrollWidth > el.clientWidth + 0.5) {
        const needed = el.clientWidth / content.scrollWidth;
        // Commentary is set in narrow side columns. Prefer a little more
        // horizontal condensation to letting a Rashi/Tosafot line cross into
        // the Gemara column; retain a conservative floor for legibility.
        const floor = el.dataset.section === "main" ? minScaleX : Math.min(minScaleX, 0.6);
        const scale = Math.max(floor, needed);
        content.style.transform = "scaleX(" + scale + ")";
        el.classList.add("is-horizontally-condensed");
        el.dataset.horizontalScale = scale.toFixed(3);
        if (needed < minScaleX) {
          el.classList.add("is-fit-limited");
          el.title = el.textContent.trim();
        }
      }
    });
  }

  function fitToViewport(root, fitMode = "contain") {
    const frame = root.querySelector(".daf-viewer__frame");
    const stage = root.querySelector(".daf-viewer__stage");
    if (!frame || !stage) return;
    if (fitMode === "width") {
      root.style.overflow = "hidden";
      root.style.height = "auto";
      root.style.minHeight = "0";
    }
    frame.style.transform = "none";
    const pad = 12;
    const availW = Math.max(80, root.clientWidth - pad * 2);
    const availH = Math.max(80, root.clientHeight - pad * 2);
    const sw = availW / frame.offsetWidth;
    const sh = availH / frame.offsetHeight;
    const scale = fitMode === "width"
      ? Math.max(0.35, Math.min(sw, 1.5))
      : Math.max(0.35, Math.min(sw, sh, 1.5));
    frame.style.transformOrigin = "top center";
    frame.style.transform = "scale(" + scale + ")";
    stage.style.width = frame.offsetWidth * scale + "px";
    stage.style.height = frame.offsetHeight * scale + "px";
    if (fitMode === "width") {
      const fittedHeight = frame.offsetHeight * scale + 24;
      root.style.height = fittedHeight + "px";
      root.style.minHeight = fittedHeight + "px";
    }
  }

  function paint(root, data, textOverride, handlers) {
    const text = mergeText(data.text, textOverride);
    const typo = data.typography || {};
    const page = data.page || {};
    const width = page.width || 520;
    const height = page.height || 800;

    root.innerHTML = "";
    root.classList.add("daf-viewer");

    const stage = document.createElement("div");
    stage.className = "daf-viewer__stage";
    const frame = document.createElement("div");
    frame.className = "daf-viewer__frame";
    const pageEl = document.createElement("div");
    pageEl.className = "daf-viewer__page";
    pageEl.style.width = width + "px";
    pageEl.style.height = height + "px";

    (data.layout || []).forEach((box) => {
      const raw = (text[box.section] || [])[box.sourceIndex];
      const html = rawToHtml(raw, box.section === "main", {
        allowBareMishna: box.forceBareMishnaMarker === true,
        emphasizeChapterOpening: box.emphasizeChapterOpening === true,
      });
      if (!html && box.role !== "body") return;
      const el = document.createElement("div");
      el.className = "daf-viewer__line";
      el.dataset.id = box.id;
      el.dataset.section = box.section;
      el.dataset.sourceIndex = String(box.sourceIndex);
      if (box.band) el.dataset.band = box.band;
      if (box.role) el.dataset.role = box.role;
      if (box.segmentId) el.dataset.segment = box.segmentId;
      if (box.forceBareMishnaMarker === true) el.dataset.forceBareMishnaMarker = "true";
      if (box.emphasizeChapterOpening === true) el.dataset.emphasizeChapterOpening = "true";
      const hadranTitle = isHadranTitle(raw);
      if (hadranTitle) el.classList.add("is-hadran-title");
      if (hadranTitle && box.hadranAlignment === "right") {
        el.classList.add("is-hadran-title--right");
      }

      const sectionTy =
        typo[box.section] ||
        (box.section === "main" ? typo.main : typo.rashi) ||
        {};
      const size = sectionTy.size || (box.section === "main" ? 15 : 10.5);
      const family = sectionTy.family || (box.section === "main" ? "Vilna" : "Rashi");
      const renderedSize = hadranTitle
        ? size * (box.hadranScale || (box.section === "main" ? 1.16 : 1.3))
        : size;
      el.dataset.baseFontSize = String(renderedSize);

      el.style.cssText = [
        "left:" + box.x + "px",
        "top:" + box.y + "px",
        "width:" + box.width + "px",
        "height:" + box.height + "px",
        "font:" + renderedSize + "px " + family,
        "line-height:" + box.height + "px",
        hadranTitle ? alignCss(box.hadranAlignment || "center") : alignCss(box.alignment),
      ].join(";");
      el.innerHTML = '<span class="daf-viewer__line-content">' + html + "</span>";

      if (handlers && handlers.onLineClick) {
        el.style.cursor = "pointer";
        el.addEventListener("click", (ev) => {
          handlers.onLineClick(
            {
              ...box,
              rawText: (text[box.section] || [])[box.sourceIndex] || "",
            },
            ev
          );
        });
      }
      pageEl.appendChild(el);
    });

    frame.appendChild(pageEl);
    stage.appendChild(frame);
    root.appendChild(stage);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-daf-src="' + src + '"]');
      if (existing) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.dataset.dafSrc = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }

  function pageIdFromUrl(url) {
    const name = String(url).split("/").pop() || "";
    return name.replace(/\.json$/i, "").replace(/\.js$/i, "");
  }

  async function loadPageData(url) {
    const id = pageIdFromUrl(url);
    global.DafPages = global.DafPages || {};
    if (global.DafPages[id]) return global.DafPages[id];

    const preferScript =
      optsPreferScript() ||
      (typeof location !== "undefined" && location.protocol === "file:");

    if (preferScript) {
      const jsUrl = String(url).replace(/\.json$/i, ".js");
      await loadScript(jsUrl);
      if (!global.DafPages[id]) {
        throw new Error("Script loaded but DafPages['" + id + "'] missing: " + jsUrl);
      }
      return global.DafPages[id];
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load " + url + " (" + res.status + ")");
    return res.json();
  }

  function optsPreferScript() {
    return !!(global.DafViewer && global.DafViewer.preferScript);
  }

  function mount(container, options) {
    if (!container) throw new Error("DafViewer.mount: container required");
    const opts = options || {};
    if (opts.preferScript) global.DafViewer.preferScript = true;
    const fontsBase = opts.fontsBase || "fonts/";
    injectFonts(fontsBase);

    let destroyed = false;
    let data = null;
    let textOverride = opts.text || null;
    const handlers = { onLineClick: opts.onLineClick || null };

    const onResize = () => {
      if (!destroyed && data) fitToViewport(container, opts.fitMode);
    };
    window.addEventListener("resize", onResize);

    async function render() {
      if (destroyed) return;
      if (!data) {
        container.innerHTML =
          '<div class="daf-viewer__empty">Loading daf…</div>';
        if (opts.pageData) data = opts.pageData;
        else if (opts.pageUrl) data = await loadPageData(opts.pageUrl);
        else throw new Error("Provide pageUrl or pageData");
      }
      if (destroyed) return;
      paint(container, data, textOverride, handlers);
      const ready = document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();
      await ready;
      if (destroyed) return;
      fitLinesHorizontally(container, data.fit);
      fitToViewport(container, opts.fitMode);
    }

    const api = {
      async reload(next) {
        if (next && next.pageUrl) {
          data = null;
          opts.pageUrl = next.pageUrl;
          delete opts.pageData;
        }
        if (next && next.pageData) {
          data = next.pageData;
        }
        if (next && "text" in next) textOverride = next.text;
        await render();
      },
      setText(nextText) {
        textOverride = nextText;
        return render();
      },
      getData() {
        return data;
      },
      destroy() {
        destroyed = true;
        window.removeEventListener("resize", onResize);
        container.innerHTML = "";
        container.classList.remove("daf-viewer");
      },
    };

    const readyPromise = render();
    api.ready = readyPromise;
    return api;
  }

  const DafViewer = { mount, rawToHtml, reflowPageData, prepareFonts };
  global.DafViewer = DafViewer;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = DafViewer;
  }
})(typeof window !== "undefined" ? window : globalThis);
