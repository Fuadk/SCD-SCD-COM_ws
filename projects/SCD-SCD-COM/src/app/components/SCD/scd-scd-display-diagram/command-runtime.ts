/**
 * Simulated FactoryTalk View SE client runtime for the Button commands.
 *
 * There is no SCADA behind this editor, so every command from the Command Wizard is carried out here against an
 * in-memory model: tags, open displays, alarms, data logs, recipes, users, symbols and so on. Each command changes that
 * model and returns a one-line result. Commands that touch the diagram itself (input fields, objects, key presses, the
 * beep) go through the RuntimeHost the diagram gives in.
 */
/**
 * A tag typed as {[Server] Name.VAL} gives "Server:Name", or just "Name" for [Local] (and for {Name.VAL}).
 * Any other text (Prosys:Square, Square, Alarm:Source, a number) is returned as it is.
 */
export function plainTagName(text: any): string {
  const typed = String(text ?? "").trim();
  const m = /^\{?\s*\[([^\]{}]*)\]\s*([^{}\[\]]+?)\s*\}?$/.exec(typed) ?? /^\{\s*()([^{}\[\]]+?)\s*\}$/.exec(typed);
  if (!m) {
    return typed;
  }
  const server = m[1].trim();
  const name = m[2].replace(/\.VAL$/i, "");
  return server && server.toLowerCase() !== "local" ? `${server}:${name}` : name;
}

export interface RuntimeHost {
  /** A function of the General script, called by an action; undefined when there is no such function. */
  callFunction?(name: string, args: string): string | undefined;
  /** Around the Language command. */
  languageChange?(stage: "before" | "after", language: string): void;
  beep(): void;
  /** Tag values changed: shapes bound to tags should redraw. */
  tagsChanged(): void;
  /** Every Numeric / String Input of the diagram. */
  inputs(): { id: string; tag: string; numeric: boolean; value: string }[];
  setInput(id: string, value: string): void;
  /** Moves the focus to the n-th object (1-based); returns false when there is none. */
  focusObject(index: number): boolean;
  objectCount(): number;
  sendKeys(keys: string): void;
  getProperty(object: string, property: string): any;
  /** Returns false when the object or property does not exist. */
  setProperty(object: string, property: string, value: any): boolean;
}

export interface RuntimeTag { name: string; value: number | string; min: number; max: number; }
export interface RuntimeDisplay {
  name: string; background: boolean; cached: boolean; alwaysUpdating: boolean; minimized: boolean; maximized: boolean;
  position: string; x?: number; y?: number; width?: number; height?: number; monitor?: number;
  tags: string[]; parameterFile: string; pinned: boolean; visible: boolean;
}
export interface RuntimeAlarm {
  source: string; acknowledged: boolean; enabled: boolean; suppressed: boolean; shelved: boolean; comment: string; resets: number;
}
export interface RuntimeDataLog { name: string; running: boolean; rate: string; fileId: string; files: number; snapshots: number; onPrimary: boolean; }

type Value = number | string;

class CommandError extends Error {}

export class CommandRuntime {
  tags = new Map<string, RuntimeTag>();
  symbols: Record<string, string> = {};
  displays: RuntimeDisplay[] = [];
  /** Display names in the order they were shown, for the navigation history commands. */
  history: string[] = [];
  historyIndex = -1;
  alarms = new Map<string, RuntimeAlarm>();
  dataLogs = new Map<string, RuntimeDataLog>();
  derived = new Set<string>();
  events = new Set<string>();
  recipes = new Map<string, Record<string, string>>();
  apps: string[] = [];
  clients: string[] = ["Me"];
  diagnostics: string[] = [];
  prints: string[] = [];
  user = "";
  language = "en-US";
  keyFile = "";
  helpOpen = "";
  /** What the diagram's own objects expose to Invoke: kept here when the host does not know the property. */
  private focusStep = 0;

  constructor(private host: RuntimeHost) {
    this.reset();
  }

  reset(): void {
    this.tags.clear();
    this.symbols = {};
    this.displays = [this.newDisplay("Me")];
    this.history = ["Me"];
    this.historyIndex = 0;
    this.alarms.clear();
    this.dataLogs.clear();
    this.derived.clear();
    this.events.clear();
    this.recipes.clear();
    this.apps = [];
    this.clients = ["Me"];
    this.diagnostics = [];
    this.prints = [];
    this.user = "";
    this.language = "en-US";
    this.keyFile = "";
    this.helpOpen = "";
    this.focusStep = 0;
  }

  // ---------------------------------------------------------------- tags

  tag(name: string, create = true): RuntimeTag | undefined {
    const clean = this.cleanTagName(name);
    const key = clean.toLowerCase();
    let tag = this.tags.get(key);
    if (!tag && create) {
      tag = { name: clean, value: 0, min: 0, max: 100 };
      this.tags.set(key, tag);
    }
    return tag;
  }

  private cleanTagName(name: string): string {
    return plainTagName(name.trim().replace(/^"(.*)"$/, "$1")).replace(/^\{(.*)\}$/, "$1");
  }

  /** Writes a value to a tag; numbers are kept inside the tag's minimum and maximum. */
  writeTag(name: string, value: Value): Value {
    const tag = this.tag(name)!;
    if (typeof value === "number") {
      if (typeof tag.value === "string") { tag.value = 0; }
      value = Math.min(tag.max, Math.max(tag.min, value));
    }
    tag.value = value;
    this.host.tagsChanged();
    return value;
  }

  readTag(name: string): Value {
    return this.tag(name)!.value;
  }

  // ---------------------------------------------------------------- running

  /** Splits a command line at the semicolons outside quotes. */
  split(text: string): string[] {
    const out: string[] = [];
    let quote = "", cur = "";
    for (const ch of text) {
      if (quote) { quote = ch === quote ? "" : quote; }
      else if (ch === '"' || ch === "'") { quote = ch; }
      else if (ch === ";") { out.push(cur); cur = ""; continue; }
      cur += ch;
    }
    out.push(cur);
    return out.map(c => c.trim()).filter(Boolean);
  }

  /** Runs a whole command line; the result of each command is added to `done`. */
  async runLine(text: string, done: string[]): Promise<void> {
    const commands = this.split(text);
    for (let i = 0; i < commands.length; i++) {
      let command = commands[i];
      // IF ... THEN a; b ELSE c ENDIF holds semicolons of its own: gather its parts up to ENDIF.
      if (/^&?\s*if\s/i.test(command) && !/\bENDIF\b/i.test(command)) {
        while (i + 1 < commands.length && !/\bENDIF\b/i.test(command)) { command += "; " + commands[++i]; }
      }
      try {
        done.push(await this.runOne(command, done));
      } catch (e) {
        done.push(`Error: ${(e as Error).message}`);
      }
    }
  }

  private async runOne(command: string, done: string[]): Promise<string> {
    const text = command.replace(/^&\s*/, "").trim();
    const name = text.split(/\s+/)[0];
    const rest = text.slice(name.length).trim();
    if (this.symbols[name]) {
      const inner: string[] = [];
      await this.runLine(`${this.symbols[name]} ${rest}`.trim(), inner);
      return `${name} = ${inner.join(", ")}`;
    }
    const lower = name.toLowerCase();
    if (lower === "if") { return this.cmdIf(rest); }
    const handler = this.handlers[lower];
    if (handler) { return handler.call(this, rest, text); }
    if (/^(\{[^{}]*\}|[^\s=<>]+)\s*=/.test(text) || name.includes("=")) { return this.cmdEqual(text); }
        // MyFunction(), MyFunction(1, "a") or Call MyFunction: a function of the General script.
    const call = /^(call\s+)?([A-Za-z_$][\w$]*)\s*(?:\(([\s\S]*)\))?$/i.exec(text);
    if (call && (call[1] || call[3] !== undefined)) {
      const result = this.host.callFunction?.(call[2], call[3] ?? "");
      if (result !== undefined) { return result; }
    }
    throw new CommandError(`Unknown command "${name}"`);
  }

  // ---------------------------------------------------------------- argument helpers

  /** Takes the next argument: a quoted string or a run of non-blank characters. */
  private nextArg(s: string): [string, string] {
    s = s.trim();
    if (s.startsWith('"')) {
      const end = s.indexOf('"', 1);
      if (end > 0) { return [s.slice(1, end), s.slice(end + 1).trim()]; }
    }
    const m = /^(\{[^{}]*\}|\S+)/.exec(s);   // {[Local] Name.VAL} is one argument
    return m ? [m[0], s.slice(m[0].length).trim()] : ["", ""];
  }

  private stripFlags(s: string, flags: string[]): { found: Set<string>; rest: string } {
    const found = new Set<string>();
    let rest = s.trim();
    let again = true;
    while (again) {
      again = false;
      for (const f of flags) {
        const m = new RegExp(`^${f.replace(/[/&]/g, "\\$&")}(?=\\s|$)`, "i").exec(rest);
        if (m) { found.add(f.toLowerCase()); rest = rest.slice(m[0].length).trim(); again = true; }
      }
    }
    return { found, rest };
  }

  private require(value: string, what: string): string {
    if (!value) { throw new CommandError(`${what} is missing`); }
    return value;
  }

  // ---------------------------------------------------------------- expressions

  evaluate(expression: string): Value {
    const tokens = this.tokenize(expression);
    let pos = 0;
    const peek = () => tokens[pos];
    const take = () => tokens[pos++];
    const isWord = (w: string) => peek()?.t === "id" && String(peek().v).toUpperCase() === w;
    const toNum = (v: Value): number => (typeof v === "number" ? v : Number(v) || 0);
    const parseOr = (): Value => {
      let l = parseAnd();
      while (isWord("OR")) { take(); const r = parseAnd(); l = toNum(l) || toNum(r) ? 1 : 0; }
      return l;
    };
    const parseAnd = (): Value => {
      let l = parseNot();
      while (isWord("AND")) { take(); const r = parseNot(); l = toNum(l) && toNum(r) ? 1 : 0; }
      return l;
    };
    const parseNot = (): Value => {
      if (isWord("NOT")) { take(); return toNum(parseNot()) ? 0 : 1; }
      return parseCmp();
    };
    const parseCmp = (): Value => {
      const l = parseAdd();
      const t = peek();
      if (t?.t === "op" && ["=", "<>", "<", ">", "<=", ">="].includes(String(t.v))) {
        take();
        const r = parseAdd();
        const bothText = typeof l === "string" && typeof r === "string";
        const a: Value = bothText ? l : toNum(l), b: Value = bothText ? r : toNum(r);
        switch (t.v) {
          case "=": return a === b ? 1 : 0;
          case "<>": return a !== b ? 1 : 0;
          case "<": return a < b ? 1 : 0;
          case ">": return a > b ? 1 : 0;
          case "<=": return a <= b ? 1 : 0;
          default: return a >= b ? 1 : 0;
        }
      }
      return l;
    };
    const parseAdd = (): Value => {
      let l = parseMul();
      while (peek()?.t === "op" && (peek().v === "+" || peek().v === "-")) {
        const op = take().v; const r = parseMul();
        if (op === "+" && (typeof l === "string" || typeof r === "string")) { l = String(l) + String(r); }
        else { l = op === "+" ? toNum(l) + toNum(r) : toNum(l) - toNum(r); }
      }
      return l;
    };
    const parseMul = (): Value => {
      let l = parseUnary();
      while (peek()?.t === "op" && ["*", "/", "%"].includes(String(peek().v))) {
        const op = take().v; const r = toNum(parseUnary());
        const a = toNum(l);
        if ((op === "/" || op === "%") && r === 0) { throw new CommandError("Division by zero"); }
        l = op === "*" ? a * r : op === "/" ? a / r : a % r;
      }
      return l;
    };
    const parseUnary = (): Value => {
      if (peek()?.t === "op" && (peek().v === "-" || peek().v === "+")) {
        const op = take().v; const v = toNum(parseUnary()); return op === "-" ? -v : v;
      }
      return parsePrimary();
    };
    const parsePrimary = (): Value => {
      const t = take();
      if (!t) { throw new CommandError("The expression is incomplete"); }
      if (t.t === "num") { return t.v as number; }
      if (t.t === "str") { return t.v as string; }
      if (t.t === "tag") { return this.readTag(String(t.v)); }
      if (t.t === "id") { return this.readTag(String(t.v)); }
      if (t.t === "op" && t.v === "(") {
        const v = parseOr();
        if (take()?.v !== ")") { throw new CommandError("A closing bracket is missing"); }
        return v;
      }
      throw new CommandError(`Unexpected "${t.v}" in the expression`);
    };
    const result = parseOr();
    if (pos < tokens.length) { throw new CommandError(`Unexpected "${tokens[pos].v}" in the expression`); }
    return result;
  }

  private tokenize(s: string): { t: "num" | "str" | "tag" | "id" | "op"; v: string | number }[] {
    const out: { t: "num" | "str" | "tag" | "id" | "op"; v: string | number }[] = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '"' || c === "'") {
        const end = s.indexOf(c, i + 1);
        if (end < 0) { throw new CommandError("A closing quote is missing"); }
        out.push({ t: "str", v: s.slice(i + 1, end) }); i = end + 1; continue;
      }
      if (c === "{") {
        const end = s.indexOf("}", i);
        if (end < 0) { throw new CommandError("A closing curly bracket is missing"); }
        out.push({ t: "tag", v: s.slice(i + 1, end) }); i = end + 1; continue;
      }
      const num = /^\d+(\.\d+)?/.exec(s.slice(i));
      if (num) { out.push({ t: "num", v: Number(num[0]) }); i += num[0].length; continue; }
      const two = s.slice(i, i + 2);
      if (["<>", "<=", ">="].includes(two)) { out.push({ t: "op", v: two }); i += 2; continue; }
      if ("+-*/%()=<>".includes(c)) { out.push({ t: "op", v: c }); i++; continue; }
      const id = /^[A-Za-z_\\&\[][A-Za-z0-9_\\:.\[\]/&]*/.exec(s.slice(i));
      if (id) { out.push({ t: "id", v: id[0] }); i += id[0].length; continue; }
      throw new CommandError(`Unexpected character "${c}" in the expression`);
    }
    return out;
  }

  /** `tag = expression` (an & in front is already removed). */
  private cmdEqual(text: string): string {
    const m = /^([^=<>]+?)\s*=\s*(.*)$/.exec(text);
    if (!m || !m[2].trim()) { throw new CommandError("The expression is missing"); }
    const value = this.evaluate(m[2]);
    const written = this.writeTag(m[1], value);
    return `${this.cleanTagName(m[1])} = ${written}`;
  }

  private async cmdIf(rest: string): Promise<string> {
    const m = /^(.*?)\s+THEN\s+(.*?)(?:\s+ELSE\s+(.*?))?\s+ENDIF\s*$/is.exec(rest);
    if (!m) { throw new CommandError("The IF command needs THEN ... ENDIF"); }
    const truth = this.evaluate(m[1]);
    const isTrue = typeof truth === "number" ? truth !== 0 : truth !== "";
    const branch = isTrue ? m[2] : m[3];
    const inner: string[] = [];
    if (branch) { await this.runLine(branch, inner); }
    return `IF ${m[1].trim()} -> ${isTrue ? "THEN" : branch ? "ELSE" : "nothing"}${inner.length ? `: ${inner.join(", ")}` : ""}`;
  }

  // ---------------------------------------------------------------- command table

  private handlers: Record<string, (rest: string, text: string) => string | Promise<string>> = {
    // ----- tags
    set: (rest) => {
      const { found, rest: r } = this.stripFlags(rest, ["/V", "&"]);
      const [tagName, valueText] = this.nextArg(r);
      this.require(tagName, "The tag name");
      this.require(valueText, "The value");
      const tag = this.tag(tagName)!;
      let value: Value;
      if (/^".*"$/.test(valueText)) { value = valueText.slice(1, -1); }
      else if (/^[+-]?\d+(\.\d+)?%$/.test(valueText)) { value = tag.min + parseFloat(valueText) / 100 * (tag.max - tag.min); }
      else if (/^-?\d+(\.\d+)?$/.test(valueText)) { value = parseFloat(valueText); }
      else if (/^(on|off)$/i.test(valueText)) { value = valueText.toLowerCase() === "on" ? 1 : 0; }
      else if (this.tag(valueText, false)) { value = this.readTag(valueText); }
      else { throw new CommandError(`"${valueText}" is not a value or a known tag`); }
      const written = this.writeTag(tagName, value);
      return `Set ${tag.name} = ${written}${found.has("/v") ? " (verified)" : ""}`;
    },
    ramp: (rest) => {
      const { found, rest: r } = this.stripFlags(rest, ["/V"]);
      const [tagName, valueText] = this.nextArg(r);
      this.require(tagName, "The tag name");
      const m = /^([+-])\s*(.+)$/.exec(valueText.replace(/\s+/g, " "));
      if (!m) { throw new CommandError("Ramp needs a signed value, such as + 5 or - 10%"); }
      const tag = this.tag(tagName)!;
      const sign = m[1] === "-" ? -1 : 1;
      let amount: number;
      const operand = m[2].trim().replace(/^\((.*)\)$/, "$1");
      const pct = /^(\d+(\.\d+)?)%+$/.exec(operand);
      if (pct) { amount = parseFloat(pct[1]) / 100 * (tag.max - tag.min); }
      else if (/^\d+(\.\d+)?$/.test(operand)) { amount = parseFloat(operand); }
      else { amount = Number(this.readTag(operand)) || 0; }
      const written = this.writeTag(tagName, Number(tag.value) + sign * amount);
      return `Ramp ${tag.name} -> ${written}${found.has("/v") ? " (verified)" : ""}`;
    },
    toggle: (rest) => {
      const { rest: r } = this.stripFlags(rest, ["/V"]);
      this.require(r, "The tag name");
      const tag = this.tag(r)!;
      const written = this.writeTag(r, Number(tag.value) === 0 ? 1 : 0);
      return `Toggle ${tag.name} -> ${written}`;
    },

    // ----- diagnostics, timing, sound
    beep: () => { this.host.beep(); return "Beep played"; },
    pause: async (rest) => {
      const seconds = Math.max(0, Number(rest) || 0);
      await new Promise(resolve => setTimeout(resolve, seconds * 1000));
      return `Pause ${seconds} s`;
    },
    remark: (rest) => {
      const text = rest.replace(/^(["'])(.*)\1$/, "$2");
      if (text.length > 132) { throw new CommandError("A remark is at most 132 characters"); }
      this.diagnostics.push(text);
      return `Remark "${text}" logged`;
    },
    playwave: (rest) => {
      const file = this.require(this.nextArg(rest)[0], "The wave file");
      if (!/\.wav$/i.test(file)) { throw new CommandError("The file must be a .wav file"); }
      this.diagnostics.push(`PlayWave ${file}`);
      this.host.beep();
      return `PlayWave ${file}`;
    },

    // ----- symbols
    define: (rest) => {
      const [symbol, value] = this.nextArg(rest);
      this.require(symbol, "The symbol");
      if (value) { this.symbols[symbol] = value; } else { delete this.symbols[symbol]; }
      return `Define ${symbol}`;
    },
    undefine: (rest) => { delete this.symbols[rest.trim()]; return `Undefine ${rest.trim()}`; },

    // ----- applications
    appstart: (rest) => { const p = this.require(rest, "The program"); this.apps.push(p); return `AppStart ${p}`; },
    appabort: (rest) => {
      const p = this.require(rest, "The program");
      const i = this.apps.findIndex(a => a.toLowerCase() === p.toLowerCase());
      if (i < 0) { throw new CommandError(`No program "${p}" is running`); }
      this.apps.splice(i, 1);
      return `AppAbort ${p}`;
    },
    appactivate: (rest) => {
      const p = this.require(rest, "The program");
      const i = this.apps.findIndex(a => a.toLowerCase() === p.toLowerCase());
      if (i < 0) { throw new CommandError(`No program "${p}" is running`); }
      this.apps.push(this.apps.splice(i, 1)[0]);
      return `AppActivate ${p}`;
    },
    ddeexecute: (rest) => {
      const c = this.require(rest, "The application, topic and command");
      this.diagnostics.push(`DDEExecute ${c}`);
      return `DDEExecute ${c} sent`;
    },
    openrslogix5000: (rest) => {
      const c = this.require(rest, "The project, program and routine");
      this.apps.push(`RSLogix 5000 ${c}`);
      return `OpenRSLogix5000 ${c}`;
    },

    // ----- displays
    display: (rest) => {
      const [name, flagText] = this.nextArg(rest);
      this.require(name, "The display");
      const d = this.findDisplay(name) ?? this.addDisplay(name);
      const f = flagText;
      const has = (re: RegExp) => re.test(f);
      d.background = has(/(^|\s)\/B(\s|$)/i);
      d.minimized = has(/(^|\s)\/Min(\s|$)/i);
      d.maximized = has(/(^|\s)\/Max(\s|$)/i);
      const zOnly = has(/(^|\s)\/Z(\s|$)/i), zaOnly = has(/(^|\s)\/ZA(\s|$)/i);
      d.cached = d.cached || zOnly || zaOnly;
      d.alwaysUpdating = d.alwaysUpdating || zaOnly;
      const tagList = /\/T\s*(.+?)(?=\s\/[A-Za-z]|$)/.exec(f);
      d.tags = tagList ? tagList[1].split(",").map(t => t.trim()).filter(Boolean) : d.tags;
      const pf = /\/P("[^"]*"|\S+)/.exec(f);
      d.parameterFile = pf ? pf[1].replace(/"/g, "") : d.parameterFile;
      const h = /\/H(\d+)/.exec(f), w = /\/W(\d+)/.exec(f), x = /\/X(\d+)/.exec(f), y = /\/Y(\d+)/.exec(f), mon = /\/M(\d+)/.exec(f);
      d.height = h ? +h[1] : d.height; d.width = w ? +w[1] : d.width;
      d.x = x ? +x[1] : d.x; d.y = y ? +y[1] : d.y; d.monitor = mon ? +mon[1] : d.monitor;
      const pos = /\/(Q[1-4]|CT|CB|CL|CR|CC|DT|DB|DL|DR|RP)(?=\s|$)/i.exec(f);
      d.position = pos ? pos[1].toUpperCase() : d.position;
      // /Z and /ZA only load the display into the cache: it is not shown.
      d.visible = !(zOnly || zaOnly) || d.visible;
      if (!(zOnly || zaOnly)) {
        d.visible = true;
        this.bringToFront(d);
        if (!d.background) { this.pushHistory(d.name); }
      }
      return `Display ${d.name} ${zOnly || zaOnly ? "cached" : d.background ? "opened in the background" : "opened"}`;
    },
    abort: (rest) => {
      const arg = rest.trim();
      if (arg.startsWith("*")) {
        const docked = /\/D/i.test(arg);
        let n = 0;
        for (const d of this.displays) {
          if (d.visible && (docked || !/^D[TBLR]$/.test(d.position))) { d.visible = false; n++; }
        }
        return `Abort * closed ${n} display${n === 1 ? "" : "s"}${docked ? " (docked too)" : ""}`;
      }
      const d = arg ? this.findDisplay(arg) : this.focused();
      if (!d || !d.visible) { throw new CommandError(arg ? `Display "${arg}" is not open` : "No display has the focus"); }
      d.visible = false;
      return `Abort ${d.name}`;
    },
    pullforward: (rest) => {
      const d = this.openDisplay(this.nameOf(rest));
      this.bringToFront(d);
      return `PullForward ${d.name}`;
    },
    pushback: (rest) => {
      const d = this.openDisplay(this.nameOf(rest));
      this.displays.splice(this.displays.indexOf(d), 1);
      this.displays.unshift(d);
      return `PushBack ${d.name}`;
    },
    setfocus: (rest) => {
      const d = this.openDisplay(this.nameOf(rest));
      this.bringToFront(d);
      return `SetFocus ${d.name}`;
    },
    pin: () => { const d = this.focused(); if (!d) { throw new CommandError("No display has the focus"); } d.pinned = true; return `Pin ${d.name}`; },
    unpin: (rest) => {
      if (rest.trim() === "*") { this.displays.forEach(d => d.pinned = false); return "Unpin all displays"; }
      const d = this.focused();
      if (!d) { throw new CommandError("No display has the focus"); }
      d.pinned = false;
      return `Unpin ${d.name}`;
    },
    flushcache: (rest) => {
      const name = this.nameOf(rest, false);
      let n = 0;
      for (const d of this.displays) {
        if ((!name || d.name.toLowerCase() === name.toLowerCase()) && d.cached) { d.cached = false; d.alwaysUpdating = false; n++; }
      }
      return `FlushCache removed ${n} display${n === 1 ? "" : "s"} from the cache`;
    },
    displaynavigationhistory: () => `Navigation history: ${this.history.join(" > ")}`,
    displaynextscreen: () => {
      if (this.historyIndex >= this.history.length - 1) { throw new CommandError("There is no next display"); }
      return this.goHistory(this.historyIndex + 1);
    },
    displaypreviousscreen: () => {
      if (this.historyIndex <= 0) { throw new CommandError("There is no previous display"); }
      return this.goHistory(this.historyIndex - 1);
    },
    printdisplay: (rest) => {
      const [target] = this.nextArg(rest);
      const file = /File="([^"]*)"/i.exec(rest);
      const wait = /\/Wait=(\d+)/i.exec(rest);
      const line = `Printed ${target || "the focused display"}${file ? ` to PDF ${file[1]}` : ""} (waited ${wait ? wait[1] : "2000"} ms)`;
      this.prints.push(line);
      return line;
    },
    screenprint: (rest) => {
      const file = /File="([^"]*)"/i.exec(rest);
      const line = `Screen printed${file ? ` to PDF ${file[1]}` : ""}`;
      this.prints.push(line);
      return line;
    },
    help: (rest) => { this.helpOpen = rest.trim() || "FactoryTalk View SE Help"; return `Help opened: ${this.helpOpen}`; },
    displayclientopen: (rest) => { const f = this.require(this.nextArg(rest)[0], "The client file"); this.clients.push(f); return `Client ${f} opened`; },
    displayclientclose: (rest) => {
      const t = this.require(this.nextArg(rest)[0], "The client");
      const key = t.toLowerCase() === "me" ? "Me" : t;
      const i = this.clients.findIndex(c => c.toLowerCase() === key.toLowerCase());
      if (i < 0) { throw new CommandError(`Client "${t}" is not open`); }
      this.clients.splice(i, 1);
      return `Client ${key} closed`;
    },

    // ----- user, language, key
    login: (rest) => {
      const [name] = this.nextArg(rest);
      this.user = name || "operator";
      return `Login ${this.user}`;
    },
    logout: () => { const was = this.user; this.user = ""; return `Logout${was ? ` ${was}` : ""}`; },
    password: () => { this.diagnostics.push("Password dialog"); return "Password dialog opened"; },
    language: (rest) => {
      const id = this.require(rest.trim(), "The language ID");
      if (!/^[a-z]{2}-[A-Z]{2}$/.test(id)) { throw new CommandError("The language ID must look like en-US"); }
      this.host.languageChange?.("before", id);
      this.language = id;
      this.host.languageChange?.("after", id);
      return `Language ${id}`;
    },
    key: (rest) => {
      const a = this.require(rest.trim(), "The key file");
      if (/^\/R$/i.test(a)) { this.keyFile = ""; return "Key file stopped"; }
      this.keyFile = a.replace(/^"|"$/g, "");
      return `Key file ${this.keyFile} running`;
    },
    sendkeys: (rest) => {
      const keys = this.require(rest.trim().replace(/^"(.*)"$/, "$1"), "The keystrokes");
      this.host.sendKeys(keys);
      return `SendKeys "${keys}"`;
    },

    // ----- focus / position
    position: (rest) => {
      const n = Math.round(Number(rest));
      if (!Number.isFinite(n) || n < 1) { throw new CommandError("The object index must be 1 or more"); }
      if (!this.host.focusObject(n)) { throw new CommandError(`There is no object number ${n}`); }
      this.focusStep = n;
      return `Position ${n}`;
    },
    nextposition: () => this.stepFocus(1, "NextPosition"),
    prevposition: () => this.stepFocus(-1, "PrevPosition"),
    nextwindow: () => this.stepWindow(1, "NextWindow"),
    prevwindow: () => this.stepWindow(-1, "PrevWindow"),

    // ----- input fields <-> tags
    download: () => {
      let n = 0;
      for (const input of this.host.inputs()) {
        if (!input.tag) { continue; }
        this.writeTag(input.tag, input.numeric ? Number(input.value) || 0 : input.value); n++;
      }
      return `Download wrote ${n} input field${n === 1 ? "" : "s"} to tags`;
    },
    downloadall: () => this.handlers["download"].call(this, "", "") as string,
    upload: () => {
      let n = 0;
      for (const input of this.host.inputs()) {
        if (!input.tag || !this.tag(input.tag, false)) { continue; }
        this.host.setInput(input.id, String(this.readTag(input.tag))); n++;
      }
      return `Upload read ${n} input field${n === 1 ? "" : "s"} from tags`;
    },
    uploadall: () => this.handlers["upload"].call(this, "", "") as string,
    recipesave: (rest) => {
      const file = this.require(this.nextArg(rest)[0], "The recipe file");
      const values: Record<string, string> = {};
      for (const input of this.host.inputs()) { if (input.numeric) { values[input.id] = input.value; } }
      this.recipes.set(file.toLowerCase(), values);
      return `RecipeSave ${file}: ${Object.keys(values).length} value${Object.keys(values).length === 1 ? "" : "s"}`;
    },
    reciperestore: (rest) => {
      const file = this.require(this.nextArg(rest)[0], "The recipe file");
      const values = this.recipes.get(file.toLowerCase());
      if (!values) { throw new CommandError(`Recipe file "${file}" was not saved`); }
      let n = 0;
      for (const input of this.host.inputs()) {
        if (input.numeric && input.id in values) { this.host.setInput(input.id, values[input.id]); n++; }
      }
      return `RecipeRestore ${file}: ${n} value${n === 1 ? "" : "s"}`;
    },
    recipeprodownload: (rest) => {
      const [fileArg, tail] = this.nextArg(rest);
      const file = this.recipeFile(fileArg);
      const status = /\/S(\S+)/.exec(tail), name = /\/R(\S+)/.exec(tail);
      const values = this.recipes.get(file.toLowerCase());
      if (!values) {
        if (status) { this.writeTag(status[1], 0); }
        throw new CommandError(`Recipe "${file}" was not uploaded yet`);
      }
      for (const [tag, v] of Object.entries(values)) { this.writeTag(tag, isNaN(Number(v)) ? v : Number(v)); }
      if (status) { this.writeTag(status[1], 1); }
      if (name) { this.writeTag(name[1], file); }
      return `RecipeProDownload ${file}: ${Object.keys(values).length} tag${Object.keys(values).length === 1 ? "" : "s"} written`;
    },
    recipeproupload: (rest) => {
      const [fileArg, tail] = this.nextArg(rest);
      const file = this.recipeFile(fileArg);
      const status = /\/S(\S+)/.exec(tail);
      const values: Record<string, string> = {};
      for (const t of this.tags.values()) { values[t.name] = String(t.value); }
      this.recipes.set(file.toLowerCase(), values);
      if (status) { this.writeTag(status[1], 1); }
      return `RecipeProUpload ${file}: ${Object.keys(values).length} tag${Object.keys(values).length === 1 ? "" : "s"} saved`;
    },
    recipeproedit: (rest) => `RecipeProEdit opened${rest.trim() ? ` (${rest.trim()})` : ""}`,
    recipeprolist: (rest) => `RecipeProList opened${rest.trim() ? ` (${rest.trim()})` : ""}`,

    // ----- user-defined macros: run the symbol of the same name when it was defined with Define
    shutdown: () => "Shutdown (no macro defined with Define)",
    startup: () => "Startup (no macro defined with Define)",

    // ----- data logs, derived tags, events
    datalogon: (rest) => { const m = this.dataLog(rest); m.running = true; return `DataLogOn ${m.name}`; },
    datalogoff: (rest) => this.logAll(rest, m => { m.running = false; }, "DataLogOff"),
    datalogsnapshot: (rest) => this.logAll(rest, m => {
      if (!m.running) { throw new CommandError(`Model "${m.name}" is not running`); }
      m.snapshots++;
    }, "DataLogSnapshot"),
    datalognewfile: (rest) => this.logAll(rest, m => { m.files++; }, "DataLogNewFile"),
    datalogmergetoprimary: (rest) => this.logAll(rest, m => { m.onPrimary = true; }, "DataLogMergeToPrimary"),
    datalogswitchback: (rest) => this.logAll(rest, m => { m.onPrimary = true; m.files++; }, "DataLogSwitchBack"),
    datalogchangerate: (rest) => {
      const [name, tail] = this.nextArg(rest);
      const m = this.dataLog(name);
      const r = /^(\d+)\s*(hundredths|tenths|seconds|minutes|hours|days)?$/i.exec(tail.trim());
      if (!r || +r[1] < 1 || +r[1] > 64000) { throw new CommandError("The rate must be a whole number from 1 to 64000"); }
      m.rate = `${r[1]} ${(r[2] ?? "seconds").toLowerCase()}`;
      return `DataLogChangeRate ${m.name} = ${m.rate}`;
    },
    datalogrenamefile: (rest) => {
      const [name, tail] = this.nextArg(rest);
      const m = this.dataLog(name);
      const id = this.require(this.nextArg(tail)[0], "The log file ID");
      if (id.length > 20) { throw new CommandError("The log file ID is at most 20 characters"); }
      m.fileId = id;
      return `DataLogRenameFile ${m.name} -> ${id}`;
    },
    derivedon: (rest) => { const f = this.require(this.nextArg(rest)[0], "The derived tag file"); this.derived.add(f); return `DerivedOn ${f}`; },
    derivedoff: (rest) => { const f = this.require(this.nextArg(rest)[0], "The derived tag file"); this.derived.delete(f); return `DerivedOff ${f}`; },
    eventon: (rest) => { const f = this.require(this.nextArg(rest)[0], "The event file"); this.events.add(f); return `EventOn ${f}`; },
    eventoff: (rest) => { const f = this.require(this.nextArg(rest)[0], "The event file"); this.events.delete(f); return `EventOff ${f}`; },

    // ----- Invoke
    invoke: (rest) => {
      let m = /^([^=()]+?)\s*=\s*(.+)$/.exec(rest);
      const target = m ? m[1].trim() : "";
      const call = m ? m[2].trim() : rest.trim();
      const c = /^(.+)\.([A-Za-z_]\w*)(?:\((.*)\))?$/.exec(call);
      if (!c) { throw new CommandError("Invoke needs object.property or object.method(...)"); }
      const object = c[1], member = c[2], hasArgs = c[3] !== undefined;
      if (hasArgs && c[3].trim() !== "") {
        const arg = c[3].trim();
        const v = /^".*"$/.test(arg) ? arg.slice(1, -1) : isNaN(Number(arg)) ? this.readTag(arg) : Number(arg);
        if (!this.host.setProperty(object, member, v)) { throw new CommandError(`${object} has no property ${member}`); }
        return `Invoke ${object}.${member} = ${v}`;
      }
      const v = this.host.getProperty(object, member);
      if (v === undefined) { throw new CommandError(`${object} has no property ${member}`); }
      if (target) { this.writeTag(target, v); }
      return `Invoke ${object}.${member} = ${v}${target ? ` -> ${target}` : ""}`;
    },

    // ----- alarms and events
    ae_acknowledge: (rest) => this.alarm(rest, a => { a.acknowledged = true; }, "AE_Acknowledge"),
    ae_clearcount: (rest) => this.alarm(rest, a => { a.resets = 0; }, "AE_ClearCount"),
    ae_disable: (rest) => this.alarm(rest, a => { a.enabled = false; }, "AE_Disable"),
    ae_enable: (rest) => this.alarm(rest, a => { a.enabled = true; }, "AE_Enable"),
    ae_remark: (rest) => {
      const m = /^(\S+)\s+(.*)$/s.exec(rest.trim());
      if (!m) { throw new CommandError("The alarm source and the comment are needed"); }
      const a = this.alarmOf(m[1]);
      a.comment = m[2].replace(/^"|"$/g, "");
      return `AE_Remark ${a.source}: "${a.comment}"`;
    },
    ae_reset: (rest) => this.alarm(rest, a => { a.acknowledged = false; a.resets++; }, "AE_Reset"),
    ae_shelve: (rest) => this.alarm(rest, a => { a.shelved = true; }, "AE_Shelve"),
    ae_unshelve: (rest) => this.alarm(rest, a => { a.shelved = false; }, "AE_Unshelve"),
    ae_suppress: (rest) => this.alarm(rest, a => { a.suppressed = true; }, "AE_Suppress"),
    ae_unsuppress: (rest) => this.alarm(rest, a => { a.suppressed = false; }, "AE_Unsuppress")
  };

  // ---------------------------------------------------------------- helpers

  /** A recipe file name; $TAG$ is a variable recipe, whose file name is the value of that tag. */
  private recipeFile(arg: string): string {
    this.require(arg, "The recipe file");
    const variable = /^\$(.+)\$$/.exec(arg);
    return variable ? String(this.readTag(variable[1])) : arg;
  }

  private newDisplay(name: string): RuntimeDisplay {
    return { name, background: false, cached: false, alwaysUpdating: false, minimized: false, maximized: false,
      position: "", tags: [], parameterFile: "", pinned: false, visible: true };
  }
  private addDisplay(name: string): RuntimeDisplay { const d = this.newDisplay(name); d.visible = false; this.displays.push(d); return d; }
  private findDisplay(name: string): RuntimeDisplay | undefined {
    const n = name.replace(/^"|"$/g, "").toLowerCase();
    return this.displays.find(d => d.name.toLowerCase() === n);
  }
  private openDisplay(name: string): RuntimeDisplay {
    const d = this.findDisplay(name);
    if (!d || !d.visible) { throw new CommandError(`Display "${name}" is not open`); }
    return d;
  }
  private nameOf(rest: string, required = true): string {
    const [n] = this.nextArg(rest);
    return required ? this.require(n, "The display") : n;
  }
  private focused(): RuntimeDisplay | undefined {
    for (let i = this.displays.length - 1; i >= 0; i--) { if (this.displays[i].visible && !this.displays[i].background) { return this.displays[i]; } }
    return undefined;
  }
  private bringToFront(d: RuntimeDisplay): void { this.displays.splice(this.displays.indexOf(d), 1); this.displays.push(d); }
  private pushHistory(name: string): void {
    if (this.history[this.historyIndex] === name) { return; }
    this.history = [...this.history.slice(0, this.historyIndex + 1), name];
    this.historyIndex = this.history.length - 1;
  }
  private goHistory(i: number): string {
    this.historyIndex = i;
    const name = this.history[i];
    const d = this.findDisplay(name) ?? this.addDisplay(name);
    d.visible = true;
    this.bringToFront(d);
    return `Display ${name}`;
  }
  private stepFocus(dir: number, label: string): string {
    const count = this.host.objectCount();
    if (!count) { throw new CommandError("There is no object to focus"); }
    this.focusStep = ((this.focusStep - 1 + dir + count) % count) + 1;
    this.host.focusObject(this.focusStep);
    return `${label} -> object ${this.focusStep}`;
  }
  private stepWindow(dir: number, label: string): string {
    const open = this.displays.filter(d => d.visible && !d.background);
    if (open.length < 2) { throw new CommandError("Only one display is open"); }
    const target = dir > 0 ? open[0] : open[open.length - 2];
    this.bringToFront(target);
    return `${label} -> ${target.name}`;
  }
  private dataLog(name: string): RuntimeDataLog {
    const n = this.require(name.replace(/^"|"$/g, ""), "The data log model");
    const key = n.toLowerCase();
    let m = this.dataLogs.get(key);
    if (!m) { m = { name: n, running: false, rate: "1 seconds", fileId: "", files: 1, snapshots: 0, onPrimary: true }; this.dataLogs.set(key, m); }
    return m;
  }
  private logAll(rest: string, fn: (m: RuntimeDataLog) => void, label: string): string {
    const [arg] = this.nextArg(rest);
    this.require(arg, "The data log model");
    if (arg === "*" || /^\/area::\*$/i.test(arg)) {
      const running = [...this.dataLogs.values()].filter(m => m.running);
      running.forEach(fn);
      return `${label} * on ${running.length} running model${running.length === 1 ? "" : "s"}`;
    }
    const m = this.dataLog(arg);
    fn(m);
    return `${label} ${m.name}`;
  }
  private alarmOf(source: string): RuntimeAlarm {
    const s = this.require(source.replace(/^"|"$/g, ""), "The alarm source");
    const key = s.toLowerCase();
    let a = this.alarms.get(key);
    if (!a) { a = { source: s, acknowledged: false, enabled: true, suppressed: false, shelved: false, comment: "", resets: 0 }; this.alarms.set(key, a); }
    return a;
  }
  private alarm(rest: string, fn: (a: RuntimeAlarm) => void, label: string): string {
    const [src, tail] = this.nextArg(rest);
    const a = this.alarmOf(src);
    fn(a);
    return `${label} ${a.source}${/\/P/i.test(tail) ? " (with comment dialog)" : ""}`;
  }
}
