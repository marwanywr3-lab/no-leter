(() => {
  const $ = (id) => document.getElementById(id);
  const TARGET = 200;
  const I18N = {
    ar: { brand: "بدون <mark>حرف</mark>", levels: "مستوى الصعوبة", easy: "سهل", mid: "وسط", hard: "صعب", newRound: "جولة جديدة", topicHint: "هذا موضوعك، اكتب عنه 200 حرف على الأقل.", reTopic: "غيّر الموضوع", banLabel: "الحرف الممنوع", reLetter: "غيّر الحرف", writeLabel: "منطقة الكتابة", ph: "ابدأ اكتب هنا. الوقت يبدأ من أول حرف.", wordsOf: "حرف من 200", badLabel: "حرف ممنوع كتبته", timeLabel: "الوقت", finish: "خلصت", doneTitle: "خلصتها بدون الحرف", again: "جولة ثانية", title: "بدون حرف",
      banPlain: "ممنوع تستخدمه في أي كلمة.", banExtra: (x) => "ممنوع تستخدمه، ولا هذي الأشكال: " + x,
      left: (n) => "باقي " + n + " حرف.", ready: "جاهز، اضغط خلصت.", badWord: (w) => "فيه حرف ممنوع في كلمة «" + w + "». عدّلها.",
      first: "هذا أول رقم لك في هذا المستوى.", newBest: (t) => "رقم جديد، أحسن من " + t + ".", kept: (t) => "أحسن رقم عندك في هذا المستوى: " + t + "." },
    en: { brand: "No <mark>Letter</mark>", levels: "Difficulty", easy: "Easy", mid: "Medium", hard: "Hard", newRound: "New round", topicHint: "Write at least 200 letters about this.", reTopic: "Change topic", banLabel: "Banned letter", reLetter: "Change letter", writeLabel: "Writing area", ph: "Start typing here. The clock starts with your first letter.", wordsOf: "letters of 200", badLabel: "banned letters typed", timeLabel: "Time", finish: "Done", doneTitle: "You did it without the letter", again: "Play again", title: "No Letter",
      banPlain: "Don't use it in any word.", banExtra: (x) => "Don't use it, or these forms: " + x,
      left: (n) => n + " letters to go.", ready: "Ready, press Done.", badWord: (w) => "Banned letter in “" + w + "”. Fix it.",
      first: "That's your first time at this level.", newBest: (t) => "New best, beating " + t + ".", kept: (t) => "Your best at this level: " + t + "." },
  };
  const TOPICS = {
    ar: ["رحلة بر مع الربع", "أول يوم في المدرسة", "القهوة العربية", "الزحمة في الصباح", "مباراة كورة", "أحلى سفرة", "المطر في الصحراء", "العزومة", "السوق القديم", "الصقور", "البحر في الصيف", "الألعاب الإلكترونية", "جوالي الجديد", "الجيران", "القطط", "أيام الإجازة", "السيارة الأولى", "المطعم المفضل", "التخييم", "النوم المتأخر", "الشاي بالنعناع", "الاختبارات", "السفر بالطيارة", "الدوام", "الأكل البيتي", "الحديقة", "الشتاء", "الغوص", "الانتظار في الطابور", "ليلة العيد", "الأصدقاء القدام", "الرياضة"],
    en: ["A road trip with friends", "The first day of school", "My favorite meal", "Rush hour in the morning", "A football match", "A rainy afternoon", "Learning to cook", "A birthday party", "The old market", "Summer at the beach", "My first phone", "The neighbors", "A pet I love", "A long flight", "My first car", "Camping under the stars", "Staying up too late", "Exam week", "A day at work", "The garden", "Winter mornings", "Learning to swim", "Waiting in line", "An old friend", "Video games", "A trip to the mountains", "Breakfast on the weekend", "The best day this year"],
  };
  const POOLS = {
    ar: { easy: ["ز", "ظ", "ذ", "ض", "ث", "ط", "ص", "غ", "خ", "ش"], mid: ["ك", "ف", "ق", "ج", "ح", "د", "س", "ع", "ه"], hard: ["م", "ر", "ب", "ت", "ن", "ي", "و"] },
    en: { easy: ["Z", "Q", "X", "J", "K", "V", "W", "Y"], mid: ["B", "C", "D", "F", "G", "H", "L", "M", "P", "U"], hard: ["A", "I", "O", "N", "R", "S", "T"] },
  };
  const FORMS = { "ي": ["ي", "ى", "ئ"], "و": ["و", "ؤ"] };
  const forms = (l) => (lang === "en" ? [l, l.toLowerCase()] : FORMS[l] || [l]);

  let lang = "ar", topic = "", letter = "", level = "mid", startedAt = 0, timer = 0, done = false;
  const t = () => I18N[lang];
  const pick = (a, not) => { let x; do { x = a[Math.floor(Math.random() * a.length)]; } while (a.length > 1 && x === not); return x; };
  const fmt = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const best = (k) => { try { return Number(localStorage.getItem("bdh-best-" + k)) || 0; } catch { return 0; } };
  const saveBest = (k, s) => { try { localStorage.setItem("bdh-best-" + k, String(s)); } catch {} };
  const bestKey = () => lang + "-" + level;

  function syncUrl() {
    try { history.replaceState(null, "", "#" + new URLSearchParams({ g: lang, t: topic, l: letter, lv: level })); } catch {}
  }

  function applyLang() {
    const d = t();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $("text").lang = lang; $("text").dir = lang === "ar" ? "rtl" : "ltr";
    document.title = d.title;
    document.querySelectorAll("[data-i18n]").forEach((e) => { e.textContent = d[e.dataset.i18n]; });
    document.querySelectorAll("[data-i18n-html]").forEach((e) => { e.innerHTML = d[e.dataset.i18nHtml]; });
    document.querySelectorAll("[data-i18n-aria]").forEach((e) => { e.setAttribute("aria-label", d[e.dataset.i18nAria]); });
    document.querySelectorAll("[data-i18n-ph]").forEach((e) => { e.placeholder = d[e.dataset.i18nPh]; });
  }

  function setRound(o) {
    if (o.topic) topic = o.topic;
    if (o.letter) letter = o.letter;
    $("topic").textContent = topic;
    $("letter").textContent = letter;
    const extra = forms(letter).filter((f) => f !== letter && f !== letter.toLowerCase());
    $("banText").textContent = extra.length ? t().banExtra(extra.join(" ")) : t().banPlain;
    syncUrl();
    render();
  }

  function newRound() {
    reset();
    setRound({ topic: pick(TOPICS[lang], topic), letter: pick(POOLS[lang][level], letter) });
  }

  function reset() {
    clearInterval(timer); timer = 0; startedAt = 0; done = false;
    $("text").value = ""; $("text").readOnly = false;
    $("result").hidden = true; $("clock").textContent = "00:00";
    render();
  }

  function render() {
    const text = $("text").value, d = t();
    const set = new Set(forms(letter));
    let bad = 0, html = "";
    for (const ch of text) {
      if (set.has(ch)) { bad++; html += '<mark class="bad">' + esc(ch) + "</mark>"; } else html += esc(ch);
    }
    $("mirror").innerHTML = html + "​";
    const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
    const n = (text.match(/\p{L}/gu) || []).length;
    $("words").textContent = n;
    $("bad").textContent = bad;
    $("badBox").classList.toggle("is-bad", bad > 0);
    $("bar").style.transform = "scaleX(" + Math.min(1, n / TARGET) + ")";
    if (text.trim() && !startedAt && !done) {
      startedAt = Date.now();
      timer = setInterval(() => { $("clock").textContent = fmt(Math.floor((Date.now() - startedAt) / 1000)); }, 500);
    }
    const st = $("status");
    const badWord = words.find((w) => [...w].some((c) => set.has(c)));
    $("finish").disabled = !(n >= TARGET && bad === 0 && !done);
    st.className = "status";
    if (done || !n) st.textContent = "";
    else if (bad > 0) { st.textContent = d.badWord(badWord); st.classList.add("is-bad"); }
    else if (n < TARGET) st.textContent = d.left(TARGET - n);
    else { st.textContent = d.ready; st.classList.add("is-ok"); }
  }

  function finish() {
    const d = t(), secs = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
    clearInterval(timer); done = true; $("text").readOnly = true;
    const prev = best(bestKey()), isBest = !prev || secs < prev;
    if (isBest) saveBest(bestKey(), secs);
    $("resTime").textContent = fmt(secs);
    $("resBest").textContent = isBest ? (prev ? d.newBest(fmt(prev)) : d.first) : d.kept(fmt(prev));
    $("result").hidden = false; $("finish").disabled = true; render();
    $("result").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  $("text").addEventListener("input", render);
  $("finish").addEventListener("click", finish);
  $("again").addEventListener("click", newRound);
  $("newRound").addEventListener("click", newRound);
  $("reTopic").addEventListener("click", () => { reset(); setRound({ topic: pick(TOPICS[lang], topic) }); });
  $("reLetter").addEventListener("click", () => { reset(); setRound({ letter: pick(POOLS[lang][level], letter) }); });
  document.querySelectorAll('input[name="lv"]').forEach((r) => r.addEventListener("change", () => { level = r.value; reset(); setRound({ letter: pick(POOLS[lang][level], letter) }); }));
  document.querySelectorAll('input[name="lang"]').forEach((r) => r.addEventListener("change", () => { lang = r.value; applyLang(); newRound(); }));

  // a shared link carries the same round to a friend
  const q = new URLSearchParams(location.hash.slice(1));
  if (I18N[q.get("g")]) { lang = q.get("g"); document.querySelector('input[name="lang"][value="' + lang + '"]').checked = true; }
  if (POOLS[lang][q.get("lv")]) { level = q.get("lv"); document.querySelector('input[name="lv"][value="' + level + '"]').checked = true; }
  applyLang();
  topic = TOPICS[lang].includes(q.get("t")) ? q.get("t") : pick(TOPICS[lang]);
  letter = POOLS[lang][level].includes(q.get("l")) ? q.get("l") : pick(POOLS[lang][level]);
  setRound({});
})();
