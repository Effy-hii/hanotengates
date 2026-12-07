(() => {
  "use strict";

  const table = (heads, rows) => `<div class="aramaic-table-wrap"><table><thead><tr>${heads.map(head => `<th>${head}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const details = (title, body) => `<details><summary>${title}</summary><div class="aramaic-detail-body">${body}</div></details>`;
  const numberedList = items => `<ol class="aramaic-check-list">${items.map(item => `<li>${item}</li>`).join("")}</ol>`;

  const topics = {
    compare: {
      kicker: "מסלול יסודות",
      title: "דמיון ושוני בין ארמית לעברית",
      intro: "עברית וארמית הן שפות אחיות: הן חולקות כתב, שורשים ומבנים דקדוקיים, אך אין לקרוא ארמית כאילו הייתה עברית בתוספת א׳ בסוף המילה.",
      goals: ["להבין מה משותף לשפות", "לזהות הבדלים מרכזיים", "להיעזר בעברית בלי לנחש"],
      contents: [["compare-family", "שפות אחיות"], ["compare-similar", "מה דומה?"], ["compare-different", "מה שונה?"], ["compare-sounds", "חילופי אותיות"], ["compare-sentence", "משפט מול משפט"]],
      sections: [
        {
          id: "compare-family",
          title: "שפות אחיות, לא אותה שפה",
          body: `<p>עברית וארמית שייכות למשפחת השפות השמיות הצפון־מערביות. הארמית הבבלית היהודית היא הניב שבו נוסח חלק גדול מן הדיון בתלמוד הבבלי. הקרבה בין השפות מסבירה מדוע מילים רבות נראות מוכרות; ההיסטוריה הנפרדת שלהן מסבירה מדוע צורת המילה, סדר המשפט ולעיתים גם המשמעות שונים.</p>
            ${details("למה הן נכתבות באותן אותיות?", "<p>בעמוד הגמרא שתי השפות מודפסות באותן עשרים ושתיים אותיות. מבחינה היסטורית, הכתב העברי המרובע התפתח מצורה של הכתב הארמי שאומצה בידי סופרים יהודים בתקופה הפרסית. הכתב המשותף מקל על הקריאה, אך גם מסתיר את המעבר משפה לשפה.</p>")}`
        },
        {
          id: "compare-similar",
          title: "מה דומה?",
          body: `<div class="aramaic-mini-grid"><div><strong>שורשים</strong><span>אמר, שמע וכתב קיימים בשתי השפות.</span></div><div><strong>בניינים</strong><span>בשתי השפות השורש נכנס לתבניות פועל שונות.</span></div><div><strong>מין ומספר</strong><span>זכר, נקבה, יחיד ורבים משפיעים על הנטייה.</span></div><div><strong>כינויים מחוברים</strong><span>ליה, בהו ומיניה מקבילים ללו, בהם וממנו.</span></div></div>
            ${details("השוואה מקורבת בין הבניינים", table(["ארמית", "עברית מקורבת", "תפקיד כללי"], [["פְּעַל", "קל", "פעולה בסיסית"], ["פַּעֵל", "פיעל", "פעולה מוגברת"], ["אַפְעֵל", "הפעיל", "גרימה"], ["אִתְפְּעֵל", "נפעל / התפעל", "סביל או חוזר"]]) + '<p class="aramaic-note">ההתאמה עוזרת להתמצא, אך אינה מאפשרת להמיר כל פועל ארמי ישירות לבניין עברי.</p>')}`
        },
        {
          id: "compare-different",
          title: "ההבדלים המרכזיים",
          body: table(["נושא", "עברית", "ארמית בבלית"], [
            ["יידוע", "האיש", "גברא — סיומת א׳ היסטורית"],
            ["מילת זיקה", "ש־, אשר", "ד־"],
            ["שייכות", "של, סמיכות", "ד־, דיד־ וכינויים"],
            ["יש / אין", "יש, אין", "אית, לית; איכא, ליכא"],
            ["מה / מי", "מה, מי", "מאי, מאן"],
            ["כאן / שם", "כאן, שם", "הכא, התם"],
            ["האיש הזה", "שם ואז כינוי", "האי גברא — כינוי ואז שם"]
          ]) + details("האם א׳ בסוף מילה היא ה״א הידיעה הארמית?", "<p>מבחינה היסטורית סיומת א׳ הייתה קשורה לצורה המיודעת. בארמית הבבלית של התלמוד ההבחנה כבר נשחקה: <strong>גברא</strong> יכול להיות „אדם” או „האיש”, ו<strong>מילתא</strong> יכולה להיות „דבר” או „הדבר”. ההקשר קובע.</p>")
        },
        {
          id: "compare-sounds",
          title: "חילופי אותיות שעוזרים לזהות משפחת מילים",
          body: `<div class="aramaic-sound-grid"><div><span>ז ⇄ ד</span><strong>זהב — דהב</strong></div><div><span>צ ⇄ ע</span><strong>ארץ — ארע</strong></div><div><span>צ ⇄ ט</span><strong>עצה — עטא</strong></div><div><span>ש ⇄ ת</span><strong>שלוש — תלת</strong></div></div><p class="aramaic-note">זהו רמז היסטורי, לא נוסחת המרה. החילופים חלים על משפחות מילים מסוימות בלבד.</p>`
        },
        {
          id: "compare-vocabulary",
          title: "מילים קרובות, מילים שונות ומילים מטעות",
          body: `<div class="aramaic-word-groups"><div><strong>זהות או קרובות</strong><p>אמר–אמר · שמע–שמע · מלך–מלכא · עולם–עלמא · דין–דינא</p></div><div><strong>שונות</strong><p>איש–גברא · אדם–איניש · בא–אתא · הלך–אזל · ראה–חזא · נתן–יהב</p></div><div><strong>דורשות הקשר</strong><p>בעי: רוצה, צריך או שואל · ליה: לו או אותו · גופא: גוף או חזרה לגוף הדיון</p></div></div>`
        },
        {
          id: "compare-sentence",
          title: "משפט מול משפט",
          body: `<div class="aramaic-sentence-compare"><div><span>עברית</span><p>אם האיש הזה רוצה, הוא חוזר ולוקח אותו.</p></div><div><span>ארמית</span><p lang="arc">אי בעי האי גברא, הדר ושקיל ליה.</p></div></div><div class="aramaic-token-row" aria-label="פירוק המשפט הארמי"><span><b>אי</b><small>אם</small></span><span><b>בעי</b><small>רוצה</small></span><span><b>האי גברא</b><small>האיש הזה</small></span><span><b>הדר</b><small>חוזר</small></span><span><b>שקיל ליה</b><small>לוקח אותו</small></span></div>`
        },
        {
          id: "compare-method",
          title: "איך להשתמש בעברית נכון",
          body: numberedList(["היעזרו בשורש המוכר כדי לשער את תחום המשמעות.", "בדקו תחיליות, סיומות וסדר מילים לפני התרגום.", "אל תניחו שמילה דומה פירושה בדיוק כמו בעברית.", "בנו תחילה תרגום מילולי, ואחר כך נסחו עברית טבעית."]) + '<button class="primary-action aramaic-inline-quiz" type="button" data-aramaic-start="compare">תרגול דמיון ושוני</button>'
        }
      ]
    },
    identify: {
      kicker: "מסלול פענוח",
      title: "כללים לזיהוי מילים בארמית",
      intro: "זיהוי טוב נשען על שלושה דברים יחד: מיקום המשפט בסוגיה, צורת המילה והתפקיד שלה במהלך הדיון.",
      goals: ["לזהות סימנים ארמיים", "לפרק מילה לרכיביה", "לקרוא ביטויי דיון שכיחים"],
      contents: [["identify-navigation", "מפת פענוח"], ["identify-context", "הקשר"], ["identify-signs", "סימני זיהוי"], ["identify-questions", "מילות שאלה"], ["identify-moves", "מהלך הסוגיה"], ["identify-breakdown", "פירוק מילה"]],
      sections: [
        {
          id: "identify-navigation",
          title: "מפת פענוח למילה לא מוכרת",
          body: `<p>לפני שמתרגמים, עובדים לפי סדר קבוע: ההקשר מוביל, אחריו צורת המילה, ולבסוף בודקים את המשמעות.</p><ol class="aramaic-decoding-steps"><li>קראו את המשפט כולו וזהו מה הגמרא מנסה לעשות.</li><li>הסירו תחיליות וסיומות מוכרות.</li><li>חפשו שורש והשוו בזהירות לעברית.</li><li>בדקו חילופי אותיות אפשריים.</li><li>אם עדיין חסר פירוש — היעזרו במילון, ברש״י או בחברותא.</li></ol><div class="aramaic-navigation-resource"><div><strong>כרטיס ניווט ללומד ארמית</strong><span>תחיליות, סיומות, חילופי אותיות ודוגמאות לפענוח.</span></div><button class="ghost-action" type="button" data-open-aramaic-navigation-card aria-haspopup="dialog">פתיחת כרטיס הניווט</button></div><p class="aramaic-resource-credit">באדיבות הרב דניאל ווינט, מכון גמרא סדורה.</p>`
        },
        {
          id: "identify-context",
          title: "התחילו מן ההקשר",
          body: `<div class="aramaic-layer-grid"><div><strong>משנה</strong><span>בדרך כלל עברית של חז״ל.</span></div><div><strong>ברייתא</strong><span>בדרך כלל עברית, גם אם היא נפתחת ב״תניא״.</span></div><div><strong>מימרת אמורא</strong><span>עשויה להופיע בעברית או בארמית.</span></div><div><strong>דיון סתמי</strong><span>שאלות ותירוצים, בדרך כלל בארמית.</span></div></div><p class="aramaic-note">המילים <strong>מתני׳</strong>, <strong>תניא</strong> ו<strong>תנו רבנן</strong> הן מסגרות ארמיות שעשויות להכניס טקסט עברי.</p>`
        },
        {
          id: "identify-signs",
          title: "סימני הזיהוי הבולטים",
          body: `<div class="aramaic-sign-grid"><div><b>־א</b><strong>סיומת שם נפוצה</strong><span>גברא, טעמא, מילתא</span></div><div><b>ד־</b><strong>ש־, אשר, של</strong><span>דאמר, דידיה</span></div><div><b>־יה</b><strong>לו, אותו, שלו</strong><span>אמר ליה, מיניה</span></div><div><b>קא</b><strong>פעולה פעילה</strong><span>קאמר, קא עביד</span></div><div><b>־ינן</b><strong>אנחנו</strong><span>אמרינן, בעינן</span></div></div>
            ${details("מתי ד־ פירושה „ש־” ומתי „של”?", table(["תפקיד", "דוגמה", "פירוש"], [["זיקה", "מאן דאמר", "מי שאמר"], ["שייכות", "דינא דמלכותא", "הדין של המלכות"], ["סיבה", "משום דסבר", "משום שהוא סבור"]]))}`
        },
        {
          id: "identify-questions",
          title: "מילות שאלה שכדאי לזהות מיד",
          body: `<div class="aramaic-flash-grid"><div><strong>מאי?</strong><span>מה?</span></div><div><strong>מאן?</strong><span>מי?</span></div><div><strong>אמאי?</strong><span>מדוע?</span></div><div><strong>היכי?</strong><span>כיצד?</span></div><div><strong>מנא לן?</strong><span>מניין לנו?</span></div><div><strong>היכי דמי?</strong><span>באיזה מקרה?</span></div></div>`
        },
        {
          id: "identify-moves",
          title: "מילים שמגלות מה הגמרא עושה",
          body: table(["ביטוי", "תפקיד בדיון"], [["מאי טעמא?", "בקשת נימוק"], ["מנא הני מילי?", "בקשת מקור"], ["היכי דמי?", "בירור המקרה"], ["הכא במאי עסקינן?", "העמדת הדין במקרה מסוים"], ["לא קשיא", "פתיחת יישוב לסתירה"], ["תא שמע", "הבאת ראיה"], ["שמע מינה", "הסקת מסקנה"], ["קא משמע לן", "הצגת החידוש"], ["תיקו", "סיום ללא הכרעה"]]) + details("מילות קישור נוספות", "<p><strong>אי</strong> — אם · <strong>אי הכי</strong> — אם כך · <strong>או דלמא</strong> — או שמא · <strong>נמי</strong> — גם · <strong>הכי</strong> — כך · <strong>הכא</strong> — כאן · <strong>התם</strong> — שם · <strong>השתא</strong> — עכשיו · <strong>אכתי</strong> — עדיין · <strong>אדרבה</strong> — להפך.</p>")
        },
        {
          id: "identify-verbs",
          title: "פעלים שחוזרים שוב ושוב",
          body: `<div class="aramaic-verb-list"><span><b>אתא</b> בא</span><span><b>אזל</b> הלך</span><span><b>חזא</b> ראה</span><span><b>יהב</b> נתן</span><span><b>שקיל</b> לקח</span><span><b>הדר</b> חזר</span><span><b>עביד</b> עושה</span><span><b>פליג</b> חולק</span><span><b>פריך</b> מקשה</span><span><b>משני</b> מתרץ</span><span><b>יליף</b> לומד</span><span><b>סבר</b> סבור</span></div><p class="aramaic-note"><strong>בעי</strong> עשויה להתפרש רוצה, צריך או שואל — ההקשר הוא שמכריע.</p>`
        },
        {
          id: "identify-breakdown",
          title: "מפרקים מילה — שלב אחר שלב",
          body: `<p>סמנו תחיליות וסיומות, מצאו את השורש, ורק אז בנו את המשמעות מחדש.</p><div class="aramaic-word-builder" aria-label="פירוק המילה דקאמרינן"><span class="prefix"><b>ד־</b><small>ש־</small></span><i>+</i><span class="marker"><b>קא</b><small>פעולה</small></span><i>+</i><span class="root"><b>אמר</b><small>השורש</small></span><i>+</i><span class="suffix"><b>־ינן</b><small>אנחנו</small></span><em>= שאנו אומרים</em></div>
            ${numberedList(["קראו את המשפט כולו וזהו את תפקידו בדיון.", "הסירו בזהירות ו־, ד־, ב־, ל־, מ־ או קא.", "בדקו סיומות כגון ־א, ־יה, ־להו, ־נא ו־ינן.", "חפשו שורש בן שלוש אותיות; זכרו שאות חלשה יכולה להיעלם.", "תרגמו מילולית, ואז נסחו עברית טבעית."])}
            ${details("עוד שלוש דוגמאות מפורקות", "<p><strong>אמר ליה</strong>: אמר + ל־ + יה = אמר לו.</p><p><strong>מאי קא משמע לן?</strong>: מה + משמיע + לנו = מה הוא בא ללמד?</p><p><strong>דנפיש טרחייהו</strong>: ד־ + נפיש + טרחא + יהו = מפני שטרחתם מרובה.</p>")}`
        },
        {
          id: "identify-check",
          title: "לפני שמתרגמים: בדיקה מהירה",
          body: `<ul class="aramaic-check-list"><li>האם זה מקור תנאי או הדיון הסתמי?</li><li>האם זיהיתי ביטוי קבוע ולא רק מילים בודדות?</li><li>האם ד־ מציינת זיקה, שייכות או סיבה?</li><li>האם הסיומת היא חלק מן השורש או כינוי חבור?</li><li>האם המילה הדומה לעברית באמת מתאימה להקשר?</li></ul><button class="primary-action aramaic-inline-quiz" type="button" data-aramaic-start="identify">תרגול זיהוי ופירוק</button>`
        }
      ]
    }
  };
  const questions = [
    { mode: "identify", q: "מה פירוש המילה „הכא”?", options: ["עכשיו", "כאן", "שם", "כך"], answer: 1, explain: "הכא פירושה „כאן”. המילה המקבילה „התם” פירושה „שם”." },
    { mode: "identify", q: "איזו מילה ארמית פירושה „מי”?", options: ["מאי", "מאן", "מנא", "נמי"], answer: 1, explain: "מאן = מי; מאי = מה; מנא = מניין; נמי = גם." },
    { mode: "identify", q: "מה פירוש „אמאי”?", options: ["כיצד", "מדוע", "מתי", "כמה"], answer: 1, explain: "אמאי היא מילת שאלה שפירושה „מדוע” או „למה”." },
    { mode: "identify", q: "מה פירוש „אית ליה”?", options: ["אין לו", "יש לו", "הוא בא", "הוא אמר"], answer: 1, explain: "אית = יש; ליה = לו. יחד: „יש לו”." },
    { mode: "identify", q: "מה פירוש „אתא”?", options: ["יצא", "ראה", "בא", "הלך"], answer: 2, explain: "אתא = בא. אזל, לעומת זאת, פירושו הלך." },
    { mode: "identify", q: "כיצד יש לפרק את „דקאמר”?", options: ["ד + קא + אמר", "דק + אמר", "ד + קאמר", "דא + ק + אמר"], answer: 0, explain: "ד־ = ש־; קא מסמנת את הפעולה; אמר הוא השורש. המשמעות: „שהוא אומר”." },
    { mode: "identify", q: "מה משמעות ד־ ב„דינא דמלכותא”?", options: ["כאשר", "של", "ממנו", "אם"], answer: 1, explain: "כאן ד־ מציינת שייכות: הדין של המלכות." },
    { mode: "identify", q: "איזה ביטוי מכניס בדרך כלל ראיה?", options: ["לא קשיא", "תא שמע", "אי הכי", "תיקו"], answer: 1, explain: "תא שמע — „בוא ושמע” — מכניס מקור שנועד לשמש ראיה." },
    { mode: "identify", q: "מה תפקיד הביטוי „לא קשיא”?", options: ["סיום הדיון", "פתיחת יישוב לסתירה", "בקשת מקור", "הבאת ראיה"], answer: 1, explain: "„לא קשיא” פותח הסבר המראה כיצד שני מקורות יכולים להתקיים יחד." },
    { mode: "identify", q: "מה פירוש „מאי נפקא מינה”?", options: ["מי אמר זאת?", "מה ההשלכה המעשית?", "באיזה מקום?", "מהו המקור?"], answer: 1, explain: "נפקא מינה היא התוצאה או ההבדל המעשי היוצא מן הדיון." },
    { mode: "identify", q: "בהקשר „בעי רבי ירמיה”, מה פירוש „בעי”?", options: ["רצה ללכת", "שאל שאלה", "השיב", "חזר בו"], answer: 1, explain: "כאן בעי פירושה „שאל”. בהקשרים אחרים היא עשויה לציין רצון או צורך." },
    { mode: "identify", q: "מה מציינת „תיקו”?", options: ["ראיה מכרעת", "שאלה ללא הכרעה", "ברייתא חדשה", "דחיית קושיה"], answer: 1, explain: "תיקו מסיימת שאלה שנשארה בלתי מוכרעת." },
    { mode: "compare", q: "איזה מבנה מתאים לארמית בבלית?", options: ["האיש הזה", "האי גברא", "גברא הזה", "זה האישא"], answer: 1, explain: "בארמית הכינוי הרומז קודם לשם: האי גברא. בעברית: האיש הזה." },
    { mode: "compare", q: "איזו מילה ארמית מקבילה ל„ארץ”?", options: ["אתר", "ארע", "עטא", "ארח"], answer: 1, explain: "ארץ–ארע מדגימות התאמה היסטורית בין צ׳ עברית לע׳ ארמית." },
    { mode: "compare", q: "איזה זוג מדגים חילוף ז׳–ד׳?", options: ["ארץ–ארע", "שלוש–תלת", "זהב–דהב", "עצה–עטא"], answer: 2, explain: "זהב בעברית מקביל לדהב בארמית." },
    { mode: "compare", q: "איזה זוג מדגים חילוף ש׳–ת׳?", options: ["זהב–דהב", "ארץ–ארע", "שלוש–תלת", "עצה–עטא"], answer: 2, explain: "במשפחת המילים הזו ש׳ העברית מקבילה לת׳ הארמית: שלוש–תלת." },
    { mode: "compare", q: "מה אפשר להסיק מסיומת א׳ במילה „גברא”?", options: ["שהמילה בהכרח מיודעת", "שזו צורה ארמית אופיינית", "שזה פועל", "שזו מילה עברית"], answer: 1, explain: "סיומת א׳ היא סימן ארמי אופייני, אך בארמית הבבלית אינה מוכיחה שהשם מיודע." },
    { mode: "compare", q: "מהי המקבילה הארמית הנפוצה ל„יש”?", options: ["לית", "אית", "מאי", "הכי"], answer: 1, explain: "אית = יש; לית = אין." },
    { mode: "compare", q: "איזה מן הזוגות אינו תרגום ישיר?", options: ["אתא–בא", "חזא–ראה", "יהב–נתן", "נמי–הלך"], answer: 3, explain: "נמי פירושה „גם”, לא „הלך”. אזל פירושה „הלך”." },
    { mode: "compare", q: "כיצד ארמית מביעה לעיתים קרובות „של”?", options: ["באמצעות ה־", "באמצעות ד־", "באמצעות קא", "באמצעות אי"], answer: 1, explain: "ד־ משמשת בין השאר לשייכות: דינא דמלכותא — הדין של המלכות." },
    { mode: "compare", q: "איזו טענה נכונה?", options: ["ארמית היא עברית משובשת", "עברית וארמית הן אותה שפה", "עברית וארמית הן שפות אחיות נפרדות", "אין ביניהן שורשים משותפים"], answer: 2, explain: "אלה שפות שמיות קרובות, אך לכל אחת מערכת דקדוק ואוצר מילים משלה." },
    { mode: "compare", q: "מהו התרגום הנכון ל„אי בעי האי גברא”?", options: ["כאשר האיש בא", "אם האיש הזה רוצה", "האיש הזה אינו רוצה", "מי האיש שרוצה"], answer: 1, explain: "אי = אם; בעי = רוצה; האי גברא = האיש הזה." },
    { mode: "compare", q: "איזו מילה דורשת זהירות מיוחדת בגלל כמה משמעויות?", options: ["דהב", "בעי", "תלת", "ארע"], answer: 1, explain: "בעי עשויה לציין רצון, צורך או שאלה, לפי המבנה וההקשר." },
    { mode: "compare", q: "היכן צפויה בדרך כלל עברית תנאית?", options: ["רק בשאלות הגמרא", "במשנה ובברייתות", "רק בסוף סוגיה", "רק אחרי תיקו"], answer: 1, explain: "המשנה והברייתות כתובות בדרך כלל בעברית; הדיון המחבר ביניהן הוא לרוב ארמי." }
  ];

  let quizState = null;
  function topicMarkup(key) {
    const topic = topics[key];
    return `<div class="aramaic-topic-toolbar"><button class="ghost-action aramaic-back" type="button" data-aramaic-back>חזרה לשני המסלולים</button><div class="aramaic-topic-tabs" role="tablist" aria-label="מסלולי לימוד בארמית"><button type="button" role="tab" data-aramaic-tab="compare" aria-selected="${key === "compare"}">דמיון ושוני</button><button type="button" role="tab" data-aramaic-tab="identify" aria-selected="${key === "identify"}">זיהוי מילים</button></div></div>
      <article class="aramaic-topic" tabindex="-1"><header class="aramaic-topic-hero"><div><p class="aramaic-kicker">${topic.kicker}</p><h3>${topic.title}</h3><p>${topic.intro}</p></div><ul class="aramaic-goals">${topic.goals.map(goal => `<li>${goal}</li>`).join("")}</ul></header>
      <nav class="aramaic-contents" aria-label="תוכן המסלול">${topic.contents.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("")}</nav>
      ${topic.sections.map((section, index) => `<section class="aramaic-learning-card" id="${section.id}"><span class="aramaic-section-number">${String(index + 1).padStart(2, "0")}</span><div><h4>${section.title}</h4>${section.body}</div></section>`).join("")}</article>`;
  }

  function openTopic(key, shouldScroll = true) {
    const shell = document.getElementById("aramaicTopicShell");
    const cards = document.getElementById("aramaicPathCards");
    if (!shell || !topics[key]) return;
    shell.innerHTML = topicMarkup(key);
    shell.hidden = false;
    cards.hidden = true;
    if (shouldScroll) shell.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    requestAnimationFrame(() => shell.querySelector(".aramaic-topic")?.focus({ preventScroll: true }));
  }

  function closeTopic() {
    const shell = document.getElementById("aramaicTopicShell");
    const cards = document.getElementById("aramaicPathCards");
    if (!shell || !cards) return;
    shell.hidden = true;
    shell.innerHTML = "";
    cards.hidden = false;
    cards.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    requestAnimationFrame(() => cards.querySelector("button")?.focus({ preventScroll: true }));
  }

  function shuffled(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuiz(mode) {
    const pool = mode === "mixed" ? questions : questions.filter(question => question.mode === mode);
    quizState = { mode, queue: shuffled(pool).slice(0, 8), index: 0, score: 0, wrong: [], answered: false, correction: false };
    document.getElementById("aramaicGameIntro").hidden = true;
    document.getElementById("aramaicQuiz").hidden = false;
    renderQuestion();
    document.getElementById("aramaicGame")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  function renderQuestion() {
    const target = document.getElementById("aramaicQuiz");
    if (!target || !quizState) return;
    if (quizState.index >= quizState.queue.length) {
      if (!quizState.correction && quizState.wrong.length) {
        quizState.queue = [...quizState.wrong];
        quizState.wrong = [];
        quizState.index = 0;
        quizState.answered = false;
        quizState.correction = true;
      } else {
        renderResult();
        return;
      }
    }
    const question = quizState.queue[quizState.index];
    const step = quizState.index + 1;
    const total = quizState.queue.length;
    target.innerHTML = `<div class="aramaic-quiz-head"><span>${quizState.correction ? "סבב תיקון" : "שאלה"} ${step} מתוך ${total}</span><span>${quizState.score} נקודות</span></div><div class="aramaic-progress" aria-hidden="true"><span style="width:${((step - 1) / total) * 100}%"></span></div><h4 class="aramaic-question">${question.q}</h4><div class="aramaic-options">${question.options.map((option, index) => `<button class="aramaic-option" type="button" data-aramaic-answer="${index}">${option}</button>`).join("")}</div><div id="aramaicFeedback"></div><div class="aramaic-quiz-actions"><button class="quit" type="button" data-aramaic-quit>יציאה מהסבב</button></div>`;
    requestAnimationFrame(() => target.querySelector("[data-aramaic-answer]")?.focus());
  }

  function answerQuestion(index) {
    if (!quizState || quizState.answered) return;
    quizState.answered = true;
    const question = quizState.queue[quizState.index];
    const correct = index === question.answer;
    if (correct) quizState.score += quizState.correction ? 50 : 100;
    else if (!quizState.correction) quizState.wrong.push(question);
    const scoreLabel = document.querySelector("#aramaicQuiz .aramaic-quiz-head span:last-child");
    if (scoreLabel) scoreLabel.textContent = `${quizState.score} נקודות`;
    document.querySelectorAll("#aramaicQuiz [data-aramaic-answer]").forEach((button, buttonIndex) => {
      button.disabled = true;
      if (buttonIndex === question.answer) button.classList.add("is-correct");
      if (buttonIndex === index && !correct) button.classList.add("is-wrong");
    });
    document.getElementById("aramaicFeedback").innerHTML = `<div class="aramaic-feedback"><strong>${correct ? "יפה מאוד!" : "כמעט. התשובה הנכונה סומנה."}</strong><p>${question.explain}</p></div>`;
    document.querySelector("#aramaicQuiz .aramaic-quiz-actions").insertAdjacentHTML("beforeend", '<button class="next" type="button" data-aramaic-next>לשאלה הבאה</button>');
    requestAnimationFrame(() => document.querySelector("#aramaicQuiz [data-aramaic-next]")?.focus());
  }

  function nextQuestion() {
    if (!quizState?.answered) return;
    quizState.index += 1;
    quizState.answered = false;
    renderQuestion();
  }

  function renderResult() {
    const target = document.getElementById("aramaicQuiz");
    const percent = Math.min(100, Math.round((quizState.score / 800) * 100));
    const message = percent >= 88 ? "שליטה מצוינת. אפשר לעבור לקריאת קטעים." : percent >= 63 ? "בסיס טוב. סבב נוסף יחזק את הזיהוי." : "התחלה טובה. כדאי לחזור למסלול ולנסות שוב.";
    target.innerHTML = `<div class="aramaic-result"><p class="aramaic-kicker">הסבב הושלם</p><h4 class="aramaic-question">כל הכבוד!</h4><div class="aramaic-result-score">${quizState.score}</div><p>${message}</p><div class="aramaic-quiz-actions"><button class="quit" type="button" data-aramaic-quit>חזרה לבחירת מסלול</button><button class="next" type="button" data-aramaic-restart>סבב חדש</button></div></div>`;
    requestAnimationFrame(() => target.querySelector("[data-aramaic-restart]")?.focus());
  }

  function quitQuiz() {
    quizState = null;
    document.getElementById("aramaicQuiz").hidden = true;
    document.getElementById("aramaicQuiz").innerHTML = "";
    document.getElementById("aramaicGameIntro").hidden = false;
    requestAnimationFrame(() => document.querySelector("#aramaicGameIntro [data-aramaic-start]")?.focus());
  }

  document.addEventListener("click", event => {
    const topicButton = event.target.closest("[data-aramaic-topic]");
    if (topicButton) { openTopic(topicButton.dataset.aramaicTopic); return; }
    const tabButton = event.target.closest("[data-aramaic-tab]");
    if (tabButton) { openTopic(tabButton.dataset.aramaicTab, false); return; }
    if (event.target.closest("[data-aramaic-back]")) { closeTopic(); return; }
    const startButton = event.target.closest("[data-aramaic-start]");
    if (startButton) { startQuiz(startButton.dataset.aramaicStart); return; }
    const answerButton = event.target.closest("[data-aramaic-answer]");
    if (answerButton) { answerQuestion(Number(answerButton.dataset.aramaicAnswer)); return; }
    if (event.target.closest("[data-aramaic-next]")) { nextQuestion(); return; }
    if (event.target.closest("[data-aramaic-restart]")) { startQuiz(quizState?.mode || "mixed"); return; }
    if (event.target.closest("[data-aramaic-quit]")) quitQuiz();
  });
})();
