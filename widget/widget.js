// Bottles: 3 bottles of water a day, told by one of fifteen 3D scenes, from a reactor core to a dragon egg. The picture is the gauge.
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically, center = Alignment.Center;
const GOAL = 3, FILES = "https://raw.githubusercontent.com/aksheyw/water-widget/main/v2/";
const same = c => P(c, c);   // the scenes are dark by day and by night
const LOOKS = {
  "Core": { file: "core", ground: same("#071013"), box: same("#13232A"), on: same("#25C8F0"), off: same("#2A3B44"), ink: same("#FFFFFF"), soft: same("#B9D3DB"), pill: same("#C8FFF2"), onPill: same("#06252B"), words: ["Core critical", "Core unstable", "Core holding", "Core stable"], start: true },
  "Three lives": { file: "hp", ground: same("#1B1036"), box: same("#2B1B55"), on: same("#FF3B58"), off: same("#4A3C86"), ink: same("#FFFFFF"), soft: same("#CFC4F2"), pill: same("#FFFFFF"), onPill: same("#2A1052"), words: ["Game over?", "Low HP", "Healing", "Full HP"] },
  "Warp": { file: "warp", ground: same("#08090D"), box: same("#1A1E28"), on: same("#7CC0FF"), off: same("#343A48"), ink: same("#FFFFFF"), soft: same("#C3CBDA"), pill: same("#FFFFFF"), onPill: same("#0B1020"), words: ["Adrift", "Warp 1", "Warp 2", "Warp 3"] },
  "High tide": { file: "tide", ground: same("#0B1A26"), box: same("#122C3B"), on: same("#3CC8E6"), off: same("#2B4656"), ink: same("#FFFFFF"), soft: same("#BCD9E4"), pill: same("#D6F6FF"), onPill: same("#06283A"), words: ["Low tide", "Rising", "Nearly in", "High tide"], start: true },
  "Three glasses": { file: "ice", ground: same("#0C3A52"), box: same("#114C6A"), on: same("#7FDCF2"), off: same("#2E6C8A"), ink: same("#FFFFFF"), soft: same("#C8E8F4"), pill: same("#FFFFFF"), onPill: same("#0B3A55"), words: ["Thirsty?", "Better", "Nearly", "Ahh"], start: true },
  "Terraform": { file: "terra", ground: same("#05070C"), box: same("#171D27"), on: same("#5CCB5F"), off: same("#333B49"), ink: same("#FFFFFF"), soft: same("#C2CCDA"), pill: same("#D4FFE6"), onPill: same("#08301C"), words: ["Dust world", "First rain", "Rising seas", "Living world"], start: true },
  "Liftoff": { file: "lift", ground: same("#170F2C"), box: same("#2A1D49"), on: same("#22D6FF"), off: same("#46386B"), ink: same("#FFFFFF"), soft: same("#D3C6EE"), pill: same("#FFFFFF"), onPill: same("#241243"), words: ["Three to go", "Two to go", "One to go", "Lift off"], start: true },
  "Boss fight": { file: "boss", ground: same("#0C1226"), box: same("#19223F"), on: same("#3B9DFF"), off: same("#38435F"), ink: same("#FFFFFF"), soft: same("#C4CEE6"), pill: same("#FFFFFF"), onPill: same("#101A38"), words: ["Boss at 100%", "Boss at 67%", "Boss at 33%", "You win"] },
  "Insert water": { file: "arcade", ground: same("#0C0722"), box: same("#1C1340"), on: same("#19C8FF"), off: same("#40336E"), ink: same("#FFFFFF"), soft: same("#CBC0EE"), pill: same("#FFFFFF"), onPill: same("#1A0E3F"), words: ["Insert water", "1 up", "Combo x2", "High score"] },
  "Golden hour": { file: "sunset", ground: same("#190D3C"), box: same("#2C1B5C"), on: same("#FF8A5C"), off: same("#4B3A7E"), ink: same("#FFFFFF"), soft: same("#DCCBF2"), pill: same("#FFF0C8"), onPill: same("#3A1240"), words: ["Dry spell", "Sun's up", "Golden hour", "Total glow"], start: true },
  "Dragon egg": { file: "egg", ground: same("#0E0D20"), box: same("#1E1C38"), on: same("#35D6C0"), off: same("#3B3960"), ink: same("#FFFFFF"), soft: same("#CFCBE8"), pill: same("#FFF1CF"), onPill: same("#2A1236"), words: ["Cold egg", "First crack", "Who's there?", "Hello you"], start: true },
  "Living book": { file: "tale", ground: same("#07131F"), box: same("#10273A"), on: same("#2FB4FF"), off: same("#294459"), ink: same("#FFFFFF"), soft: same("#BFD8E8"), pill: same("#D6F6FF"), onPill: same("#062B45"), words: ["Closed book", "Page one", "Plot twist", "Happy ending"], start: true },
  "Potion shelf": { file: "brew", ground: same("#140E16"), box: same("#2A1D2E"), on: same("#C06BFF"), off: same("#4B3A52"), ink: same("#FFFFFF"), soft: same("#DCCFE2"), pill: same("#FFF1CF"), onPill: same("#33163F"), words: ["Empty shelf", "First brew", "Double dose", "Full power"], start: true },
  "Crystal ball": { file: "orb", ground: same("#120A22"), box: same("#25173F"), on: same("#FF6FB4"), off: same("#443463"), ink: same("#FFFFFF"), soft: same("#D8CBEE"), pill: same("#FFEBD0"), onPill: same("#331048"), words: ["Thirst ahead", "Mist lifts", "Nearly clear", "Bright future"], start: true },
  "Locked case": { file: "case", ground: same("#17110D"), box: same("#2B211A"), on: same("#4FD8FF"), off: same("#4D4037"), ink: same("#FFFFFF"), soft: same("#DDD0C4"), pill: same("#FFE9C8"), onPill: same("#33210F"), words: ["Under cover", "One cracked", "Two cracked", "Case open"], start: true },
};
const NAMES = Object.keys(LOOKS), MIX = "New one each day";
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([k, s]) => [k, s.default]));
const say = (s, size, weight, color, m = M, more) => Text(String(s), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, ...more });

// Date helpers, from the starter code that comes with Claude's Android widget skill.
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const keyOf = day => new Date(day * DAY).toISOString().slice(0, 10);
const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const on = (ctx, day) => ctx.state.log[keyOf(day)] ?? 0;
const drunk = ctx => on(ctx, todayOf(ctx));
const lookOf = ctx => { const { design } = settingsOf(ctx); return LOOKS[design] ?? LOOKS[NAMES[todayOf(ctx) % NAMES.length]]; };

// One picture for each count, in 4 cuts by the shape of its box, so that the words and the tanks always show whole.
const cutOf = shape => (shape >= 2 ? "x" : shape >= 1.5 ? "w" : shape >= 0.97 ? "m" : "s");
const scene = (K, n, shape, m) => Image(FILES + K.file + "-" + cutOf(shape) + n + ".jpg", m, { contentScale: ContentScale.Crop, contentDescription: K.words[n] + ", " + n + " of " + GOAL + " bottles today" });

const add = (K, b, word) => Button(M.height(b), { onClick: action("add"), shape: CircleShape, contentPadding: word ? PaddingValues({ start: 12, end: 16 }) : PaddingValues(0), colors: ButtonDefaults.buttonColors({ containerColor: K.pill, contentColor: K.onPill }) },
  Icon("add", M.size(20), { bold: true, tint: K.onPill, contentDescription: "Add a bottle" }), word ? say("Bottle", 15, SemiBold, K.onPill, M.padding({ start: 6 })) : null);
const disc = (K, b) => FilledIconButton(M.size(b), { onClick: action("add"), colors: IconButtonDefaults.filledIconButtonColors({ containerColor: K.pill, contentColor: K.onPill }) }, Icon("add", M.size(20), { bold: true, tint: K.onPill, contentDescription: "Add a bottle" }));
const undo = (K, b) => Box(M.size(b).clip(CircleShape).background(K.box).border(1, K.soft, CircleShape).clickable(action("undo")), { contentAlignment: center }, Icon("arrowBendUpLeft", M.size(20), { tint: K.ink, contentDescription: "Undo" }));
// At the goal the plus goes: the scene says it is done. Each control keeps its place.
const keys = (K, n, b, { word = false, start = false, mid = null } = {}) => {
  const plus = n < GOAL ? (word ? add(K, b, true) : disc(K, b)) : null, back = n > 0 ? undo(K, b) : null;
  return start ? Row(mid ? M.fillMaxWidth() : M, { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, plus ?? Spacer(M.size(b)), back, mid ? [Spacer(M.weight(1)), mid] : null)
    : Row(M.fillMaxWidth(), { verticalAlignment: middle }, back ?? Spacer(M.size(b)), Spacer(M.weight(1)), mid, mid ? Spacer(M.weight(1)) : null, plus ?? Spacer(M.size(b)));
};

// The last 7 days, today last: three segments a day, lit from the foot. Today is bold.
const week = (ctx, K, m) => {
  const t = todayOf(ctx), slim = ctx.width < 200;
  return Row(m, { horizontalArrangement: Arrangement.spacedBy(slim ? 3 : 6) }, Array.from({ length: 7 }, (_, k) => {
    const day = t - 6 + k, v = Math.min(GOAL, on(ctx, day)), now = k === 6;
    return Column(M.weight(1).fillMaxHeight().semantics({ contentDescription: sayDay(day, ctx.locale, { weekday: "long" }) + ", " + v + " of " + GOAL }), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.spacedBy(3) },
      [2, 1, 0].map(i => Box(M.fillMaxWidth().weight(1).background(i < v ? K.on : K.off, RoundedCornerShape(4)))),
      say(sayDay(day, ctx.locale, { weekday: "narrow" }), slim ? 11 : 13, now ? Bold : Normal, now ? K.ink : K.soft, M.padding({ top: 3 })));
  }));
};
// The last 4 weeks as dots, the stronger the fuller: only where a high cell has the room.
const month = (ctx, K, h) => {
  const t = todayOf(ctx), data = Array.from({ length: 28 }, (_, k) => Math.min(1, on(ctx, t - 27 + k) / GOAL)), full = data.filter(v => v === 1).length;
  return Column(M.fillMaxWidth(), say((full === 1 ? "1 full day" : full + " full days") + (ctx.width < 200 ? "" : " in 4 weeks"), 13, Normal, K.soft, M.padding({ bottom: 8 })),
    Dots(M.fillMaxWidth().height(h).semantics({ contentDescription: "The last 4 weeks, " + full + " full days" }), { data, rows: ctx.width < 200 ? 4 : 2, gap: 0.3, shape: "rounded", color: K.on, empty: K.off }));
};

// The same week as a small readout on the scene, for the wide cell: no letters, today last and brighter at its foot.
const strip = (ctx, K) => {
  const t = todayOf(ctx), days = Array.from({ length: 7 }, (_, k) => Math.min(GOAL, on(ctx, t - 6 + k)));
  return Row(M.clip(RoundedCornerShape(8)).background(K.box).padding({ horizontal: 8, vertical: 7 }).semantics({ contentDescription: Math.min(GOAL, drunk(ctx)) + " of " + GOAL + " today" + (ctx.width >= 300 ? ". The last 7 days: " + days.join(", ") : "") }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(4) },
    say(Math.min(GOAL, drunk(ctx)) + " of " + GOAL, 13, Bold, K.ink, M.padding({ end: ctx.width >= 300 ? 4 : 0 })), ctx.width < 300 ? null : days.map((v, k) => Column(M.width(12), { verticalArrangement: Arrangement.spacedBy(2) }, [2, 1, 0].map(i => Box(M.fillMaxWidth().height(4).background(i < v ? (k === 6 ? K.ink : K.on) : K.off, RoundedCornerShape(2)))))));
};

widget = {
  initialState: { log: {} },
  settings: { design: { title: "Design", type: "list", choices: [...NAMES, MIX], default: "Core" } },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx) {
      const t = todayOf(ctx), log = ctx.state.log;
      log[keyOf(t)] = Math.min(GOAL, on(ctx, t) + 1);
      const oldest = keyOf(t - 60);
      for (const k of Object.keys(log)) if (k < oldest) delete log[k];
    },
    undo(ctx) { const t = todayOf(ctx), v = on(ctx, t); if (v > 0) ctx.state.log[keyOf(t)] = v - 1; },
  },
  control: ctx => { const n = drunk(ctx); return { title: n < GOAL ? "Add a bottle" : "Bottles done", value: n + " of " + GOAL, icon: n < GOAL ? "add" : "check", action: "add" }; },
  lockScreen: {
    circular: ctx => Box(M.fillMaxSize().padding(4).semantics({ contentDescription: drunk(ctx) + " of " + GOAL + " bottles of water" }), { contentAlignment: center },
      CircularProgressIndicator(M.fillMaxSize(), { progress: drunk(ctx) / GOAL, color: Color.White, trackColor: Color(0x40FFFFFF) }),
      Column(M.padding(13), { horizontalAlignment: Alignment.CenterHorizontally }, Icon("beaker", M.size(12)), Text(drunk(ctx) + "/" + GOAL, { fontSize: 14, fontWeight: 700, lineHeight: 16, letterSpacing: 0 }))),
    rectangular: ctx => Row(M.fillMaxSize().padding({ start: 18, end: 6 }), { verticalAlignment: middle },
      Column(M.weight(1).padding({ vertical: 8 }), Text("Bottles", { fontSize: 12, letterSpacing: 0, maxLines: 1 }), Text(drunk(ctx) + " of " + GOAL, { fontSize: ctx.width < 150 ? 14 : 18, fontWeight: 700, letterSpacing: 0, maxLines: 1 })),
      drunk(ctx) < GOAL ? IconButton({ onClick: action("add") }, Icon("addCircle", { contentDescription: "Add a bottle" })) : null),
  },
  render(ctx) {
    const K = lookOf(ctx), n = Math.min(GOAL, drunk(ctx)), W = ctx.width, H = ctx.height, root = child => Surface({ color: K.ground, contentColor: K.ink }, child);
    // Tall and large: the scene on top, whole, and the week with the buttons under it.
    const broad = W >= 250, ratio = broad ? 1.585 : 0.89, sh = Math.min(Math.round(W / ratio), broad ? H - 122 : H - 72), under = H - sh;
    if (H >= 280 && under >= 56 && W / H < 1.3) {
      const E = 16, showWeek = under >= 118, more = under >= 300, b = under >= 170 && broad ? 44 : 40;
      return root(Column(M.fillMaxSize(),
        Box(M.fillMaxWidth().height(sh), scene(K, n, W / sh, M.fillMaxSize())),
        Column(M.fillMaxWidth().weight(1).padding({ start: E, end: E, top: showWeek ? 12 : 8, bottom: showWeek ? 16 : 8 }), { verticalArrangement: Arrangement.Center },
          showWeek ? week(ctx, K, M.fillMaxWidth().weight(1)) : null, more ? Box(M.padding({ top: 16 }), month(ctx, K, broad ? Math.round((W - 32) / 7) : 48)) : null, showWeek ? Spacer(M.height(12)) : null, keys(K, n, b, { word: broad, mid: W >= 170 ? say(n + " of " + GOAL, broad ? 17 : 15, Bold, K.ink) : null }))));
    }
    // Low and broad, or a phone on its side: the scene at the start, the count and the buttons beside it.
    if (H < 150 || W / H > 2.05) {
      const pw = Math.min(Math.round(H * 1.585), Math.round(W * 0.56)), low = H < 150;
      return root(Row(M.fillMaxSize(), { verticalAlignment: middle }, Box(M.width(pw).fillMaxHeight(), scene(K, n, pw / H, M.fillMaxSize())),
        Column(M.weight(1).fillMaxHeight().padding({ horizontal: low ? 12 : 20, vertical: low ? 8 : 16 }), { verticalArrangement: Arrangement.Center },
          low ? null : say("Bottles today", 15, Normal, K.soft), say(n + " of " + GOAL, low ? 20 : 34, Bold, K.ink, M.padding({ bottom: low ? 6 : 12, top: low ? 0 : 4 }).semantics({ contentDescription: n + " of " + GOAL + " bottles today" })),
          H >= 230 ? week(ctx, K, M.fillMaxWidth().weight(1).padding({ bottom: 16 })) : null, keys(K, n, 40, { start: low }))));
    }
    // Small and wide: the scene is the widget.
    const wide = W / H >= 0.97;
    return root(Box(M.fillMaxSize(), scene(K, n, W / H, M.fillMaxSize()), Column(M.fillMaxSize().padding(W < 150 ? 9 : 14), Spacer(M.weight(1)), keys(K, n, W < 150 ? 34 : 40, { start: wide && K.start, mid: wide ? strip(ctx, K) : null }))));
  },
};
