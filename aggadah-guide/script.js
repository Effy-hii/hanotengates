// לגשת לעולם האגדה — page behaviour.
// Everything long starts closed: drawers are <details> without [open], the
// approach panel and the lens reading start empty until the learner picks one.

(() => {
  // ---------- Came from a sugya? The back link returns to its identity card ----------
  const params = new URLSearchParams(location.search);
  const fromChapter = params.get("chapter"), fromSugya = params.get("sugya");
  const safe = value => /^[\w-]{1,80}$/.test(value || "");
  if (safe(fromChapter) && safe(fromSugya)) {
    const back = document.querySelector(".guide-back");
    back.href = `../ta-shma-demo-four-paths-ux-work.html?assistantView=view-chapter&chapter=${fromChapter}&sugya=${fromSugya}&assistantAction=identity`;
    back.textContent = "חזרה לסוגיה";
    // Opened from a sugya in a new tab: the sugya is still open in the first tab,
    // so close this one. If the browser refuses to close it, follow the link instead.
    back.addEventListener("click", event => {
      if (history.length > 1) return;
      event.preventDefault();
      window.close();
      setTimeout(() => { location.href = back.href; }, 150);
    });
  }

  // ---------- Side rail follows the section in view ----------
  const navLinks = [...document.querySelectorAll(".side-nav a")];
  const screens = [...document.querySelectorAll("[data-screen]")];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const on = link.dataset.section === entry.target.id;
          link.classList.toggle("active", on);
          if (on) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    screens.forEach(screen => observer.observe(screen));
  }

  // ---------- "Open all examples" toggle for a section ----------
  document.querySelectorAll("[data-toggle-all]").forEach(button => {
    const scope = document.getElementById(button.dataset.toggleAll);
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-pressed") !== "true";
      scope.querySelectorAll(".family-card details").forEach(d => { d.open = open; });
      button.setAttribute("aria-pressed", String(open));
      button.textContent = open ? "סגירת כל הדוגמאות" : "פתיחת כל הדוגמאות";
    });
  });

  // ---------- Spectrum: one approach open at a time, click again to close ----------
  const template = document.getElementById("approachData");
  const panel = document.getElementById("approachPanel");
  const empty = document.getElementById("approachEmpty");
  const stations = [...document.querySelectorAll(".station")];

  const closeApproach = () => {
    panel.hidden = true;
    panel.replaceChildren();
    empty.hidden = false;
    stations.forEach(s => s.setAttribute("aria-expanded", "false"));
  };

  const openApproach = key => {
    const source = template.content.querySelector(`article[data-approach="${key}"]`);
    if (!source) return;
    const article = source.cloneNode(true);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "ghost-action panel-close";
    close.textContent = "סגירה";
    close.addEventListener("click", () => {
      const active = stations.find(s => s.getAttribute("aria-expanded") === "true");
      closeApproach();
      active?.focus();
    });
    article.append(close);
    panel.replaceChildren(article);
    panel.hidden = false;
    empty.hidden = true;
    stations.forEach(s => s.setAttribute("aria-expanded", String(s.dataset.approach === key)));
    history.replaceState(null, "", `#approach-${key}`);
  };

  stations.forEach(station => station.addEventListener("click", () => {
    if (station.getAttribute("aria-expanded") === "true") closeApproach();
    else openApproach(station.dataset.approach);
  }));

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) {
      const active = stations.find(s => s.getAttribute("aria-expanded") === "true");
      closeApproach();
      active?.focus();
    }
  });

  // ---------- Lenses: one reading of Rabbah bar bar Chana per approach ----------
  const readings = {
    limit: ["הגבלת סמכות", "סיפורי מסע מוגזמים של יורדי ים. אין חובה לקבל אותם, ואפשר להניח להם.", "בדרך הגאונים ור׳ אברהם בן הרמב״ם"],
    literal: ["פשט מילולי", "דברים שרבה ראה או שמע כפשוטם: פלאי הבריאה, שהעולם גדול ומופלא ממה שאנו מכירים.", "״הכת הראשונה״ בלשון הרמב״ם"],
    local: ["פרשנות מקומית", "משל על גלויות ישראל ועל הגאולה. הגלים הם הצרות, והספינה שניצלת היא עם ישראל.", "בדרך המהרש״א בחידושי אגדות"],
    allegory: ["אלגוריה פילוסופית", "משל למסע השכל ולסכנותיו: מי שיוצא לים העמוק של החקירה צריך לדעת היכן הוא עלול לטבוע.", "ברוח ״הכת השלישית״ של הרמב״ם"],
    essence: ["מהות פנימית", "תיאור של כוחות רוחניים ומוסריים שפועלים בעולם, ולא דיווח על מסע ימי.", "בדרך המהר״ל בחידושי אגדות"],
    sod: ["סוד", "רמזים לסודות הקבלה (הגר״א), או מסע הנפש בעבודת ה׳ (ר׳ נחמן מברסלב בליקוטי מוהר״ן).", "בדרך המקובלים והחסידות"],
    academic: ["קריאה ספרותית-היסטורית", "סוגה מוכרת של סיפורי מסע ופלאים מן העולם העתיק, שעוצבה כאן בלבוש יהודי ובשפת בית המדרש.", "בכלים של חקר האגדה"]
  };
  const lensButtons = [...document.querySelectorAll(".lens")];
  const reading = document.getElementById("lensReading");
  const emptyLens = reading.innerHTML;

  lensButtons.forEach(button => button.addEventListener("click", () => {
    const wasOn = button.getAttribute("aria-pressed") === "true";
    lensButtons.forEach(b => b.setAttribute("aria-pressed", "false"));
    if (wasOn) { reading.innerHTML = emptyLens; return; }
    button.setAttribute("aria-pressed", "true");
    const [title, text, by] = readings[button.dataset.lens];
    reading.replaceChildren();
    const h = document.createElement("h3"); h.textContent = title;
    const p = document.createElement("p"); p.textContent = text;
    const s = document.createElement("small"); s.textContent = by;
    reading.append(h, p, s);
  }));

  // ---------- Deep link: #approach-<key> opens that station ----------
  const match = location.hash.match(/^#approach-(\w+)$/);
  if (match) {
    openApproach(match[1]);
    document.getElementById("spectrum")?.scrollIntoView();
  }
})();
