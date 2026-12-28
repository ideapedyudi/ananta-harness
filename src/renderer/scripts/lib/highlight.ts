// Lightweight syntax highlighting for code blocks.
// Single-pass regex-based tokenizer; its CSS classes (.tok-*) are defined in styles/chat.css.

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeCode(s: string): string {
  return s.replace(/[&<>"']/g, (c: string) => ESCAPES[c] ?? c);
}

const ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  python3: "python",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  "c++": "cpp",
  cs: "csharp",
  "c#": "csharp",
  rb: "ruby",
  rs: "rust",
  yml: "yaml",
  xml: "html",
  xhtml: "html",
  svg: "html",
};

const PLAIN_LANGS = new Set(["text", "plaintext", "plain", "txt", "markdown", "md"]);

const PY_KEYWORDS = "def return if elif else for while in not and or is import from as class try except finally with lambda pass break continue yield raise global nonlocal assert del async await match case self cls";
const PY_TYPES = "print len range int str float bool list dict set tuple bytes bytearray complex object type isinstance enumerate zip map filter sum min max abs input open super repr id hex oct bin round divmod sorted reversed any all iter next";
const PY_CONSTANTS = "True False None";

const JS_KEYWORDS = "const let var function return if else for while do switch case break continue new delete typeof instanceof in of try catch finally throw class extends super this import export default from as async await yield static get set void enum interface type namespace implements readonly public private protected abstract declare is keyof infer satisfies";
const JS_TYPES = "Array Object String Number Boolean BigInt Symbol Promise Error Map Set WeakMap WeakSet Date RegExp JSON Math console parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent setTimeout setInterval clearTimeout clearInterval queueMicrotask Intl string number boolean object any unknown never void symbol bigint";
const JS_CONSTANTS = "true false null undefined NaN Infinity";

const JAVA_KEYWORDS = "public private protected static final void class interface enum extends implements new return if else for while do switch case break continue try catch finally throw throws import package abstract synchronized volatile transient native instanceof super this assert var record sealed permits";
const JAVA_TYPES = "String Object Integer Long Double Float Boolean Byte Character Math System StringBuilder ArrayList HashMap HashSet List Map Set Optional byte short int long float double char boolean";

const CPP_KEYWORDS = "int char void float double long short unsigned signed const static extern struct union enum typedef sizeof return if else for while do switch case break continue goto template typename class public private protected virtual friend inline constexpr noexcept operator using namespace new delete this try catch throw mutable explicit";
const CPP_CONSTANTS = "true false nullptr NULL";

const CS_KEYWORDS = "using namespace public private protected internal static readonly sealed abstract virtual override class interface enum struct record event delegate get set value async await var dynamic base this new params ref out in is as if else for foreach while do switch case break continue try catch finally throw return yield extern unsafe fixed sizeof true false null";
const CS_TYPES = "String Object Integer Double Single Decimal Boolean Byte Char Int16 Int32 Int64 UInt16 UInt32 UInt64 List Dictionary Task Console Math string object int long double float bool byte char decimal var dynamic";

const GO_KEYWORDS = "package import func var const type struct interface map chan go defer return if else for range switch case break continue fallthrough select default";
const GO_TYPES = "string int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 uintptr float32 float64 bool byte rune error any comparable";
const GO_CONSTANTS = "true false nil iota";

const RUST_KEYWORDS = "fn let mut const static ref move return if else match for while loop break continue struct enum trait impl pub use mod crate self Self super where async await dyn type as in unsafe extern";
const RUST_TYPES = "String Vec Box Option Result Some Ok Err Error i32 i64 i128 isize u32 u64 u128 usize f32 f64 bool char str";
const RUST_CONSTANTS = "true false";

const PHP_KEYWORDS = "function class interface trait extends implements public private protected static final abstract const var new return if elseif else endif foreach while endwhile for endfor switch case default break continue try catch finally throw echo print require include require_once include_once use namespace as global isset empty unset list array clone instanceof goto declare";
const PHP_TYPES = "array string int float bool object mixed iterable callable void self parent";
const PHP_CONSTANTS = "true false null";

const RUBY_KEYWORDS = "def end class module if elsif else unless case when for while until do begin rescue ensure raise return yield break next redo retry require require_relative include private public protected self";
const RUBY_TYPES = "String Integer Float Boolean Array Hash Symbol Object Numeric Proc";
const RUBY_CONSTANTS = "true false nil";

const SQL_KEYWORDS = "select from where insert into values update set delete create table drop alter index view join left right full inner outer cross on group by order having limit offset as and or not exists between like in is primary key foreign references constraint unique check default asc desc distinct union all intersect except case when then else end begin commit rollback transaction truncate grant revoke";
const SQL_CONSTANTS = "true false null";

const BASH_KEYWORDS = "if then else elif fi for while until do done case esac function select in echo export local readonly declare typeset set unset shift return break continue exit source";

function words(list: string): Set<string> {
  return new Set(list.split(/\s+/).filter(Boolean));
}

interface HighlightConfig {
  keywords: Set<string>;
  types: Set<string>;
  constants: Set<string>;
  lineComments: string[];
  blockComment: boolean;
  triple: boolean;
  template: boolean;
  caseInsensitive: boolean;
  propOnColon: boolean;
  capitalizeTypes: boolean;
}

interface ConfigOptions {
  keywords?: string;
  types?: string;
  constants?: string;
  lineComments?: string[];
  blockComment?: boolean;
  triple?: boolean;
  template?: boolean;
  caseInsensitive?: boolean;
  propOnColon?: boolean;
  capitalizeTypes?: boolean;
}

function config({
  keywords = "",
  types = "",
  constants = "",
  lineComments = [],
  blockComment = false,
  triple = false,
  template = false,
  caseInsensitive = false,
  propOnColon = false,
  capitalizeTypes = true,
}: ConfigOptions = {}): HighlightConfig {
  return {
    keywords: words(keywords),
    types: words(types),
    constants: words(constants),
    lineComments,
    blockComment,
    triple,
    template,
    caseInsensitive,
    propOnColon,
    capitalizeTypes,
  };
}

const JS_CONFIG = () =>
  config({ keywords: JS_KEYWORDS, types: JS_TYPES, constants: JS_CONSTANTS, lineComments: ["//"], blockComment: true, template: true, propOnColon: false });

const GENERIC_CONFIG = () =>
  config({
    keywords: `${JS_KEYWORDS} ${PY_KEYWORDS} ${JAVA_KEYWORDS}`,
    types: `${JS_TYPES} ${PY_TYPES} ${JAVA_TYPES}`,
    constants: `${JS_CONSTANTS} ${PY_CONSTANTS}`,
    lineComments: ["//", "#"],
    blockComment: true,
    template: true,
  });

function getConfig(lang: string): HighlightConfig {
  switch (lang) {
    case "python":
      return config({ keywords: PY_KEYWORDS, types: PY_TYPES, constants: PY_CONSTANTS, lineComments: ["#"], triple: true });
    case "javascript":
    case "typescript":
      return JS_CONFIG();
    case "java":
      return config({ keywords: JAVA_KEYWORDS, types: JAVA_TYPES, constants: "true false null", lineComments: ["//"], blockComment: true });
    case "c":
    case "cpp":
      return config({ keywords: CPP_KEYWORDS, types: "size_t ssize_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t String std string vector", constants: CPP_CONSTANTS, lineComments: ["//"], blockComment: true });
    case "csharp":
      return config({ keywords: CS_KEYWORDS, types: CS_TYPES, constants: "true false null", lineComments: ["//"], blockComment: true });
    case "go":
      return config({ keywords: GO_KEYWORDS, types: GO_TYPES, constants: GO_CONSTANTS, lineComments: ["//"], blockComment: true, capitalizeTypes: false });
    case "rust":
      return config({ keywords: RUST_KEYWORDS, types: RUST_TYPES, constants: RUST_CONSTANTS, lineComments: ["//"], blockComment: true });
    case "php":
      return config({ keywords: PHP_KEYWORDS, types: PHP_TYPES, constants: PHP_CONSTANTS, lineComments: ["//", "#"], blockComment: true });
    case "ruby":
      return config({ keywords: RUBY_KEYWORDS, types: RUBY_TYPES, constants: RUBY_CONSTANTS, lineComments: ["#"] });
    case "sql":
      return config({ keywords: SQL_KEYWORDS, constants: SQL_CONSTANTS, lineComments: ["--"], blockComment: true, caseInsensitive: true, capitalizeTypes: false });
    case "bash":
      return config({ keywords: BASH_KEYWORDS, lineComments: ["#"], capitalizeTypes: false });
    case "json":
      return config({ constants: "true false null", capitalizeTypes: false });
    case "yaml":
      return config({ constants: "true false null yes no on off True False Null", lineComments: ["#"], propOnColon: true, capitalizeTypes: false });
    case "toml":
      return config({ constants: "true false", lineComments: ["#"], propOnColon: true, capitalizeTypes: false });
    case "css":
      return config({ constants: "important", blockComment: true, propOnColon: true, capitalizeTypes: false });
    case "scss":
    case "less":
      return config({ constants: "important", lineComments: ["//"], blockComment: true, propOnColon: true, capitalizeTypes: false });
    default:
      return GENERIC_CONFIG();
  }
}

const NAME_FUNCTION = new Set(["def", "function", "fn", "func"]);
const NAME_TYPE = new Set(["class"]);

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildTokenRegex(cfg: HighlightConfig): RegExp {
  const parts = [];

  if (cfg.blockComment) parts.push(String.raw`(?<block>\/\*[\s\S]*?\*/)`);
  if (cfg.lineComments.length) {
    const line = cfg.lineComments.map((c) => `${escapeRegex(c)}[^\n]*`).join("|");
    parts.push(`(?<line>${line})`);
  }
  if (cfg.triple) {
    parts.push(String.raw`(?<triple>(?:[bBuUrRfF]{0,2})(?:"""[\s\S]*?"""|'''[\s\S]*?'''))`);
  }
  parts.push(String.raw`(?<str>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')`);
  if (cfg.template) parts.push("(?<template>`(?:\\\\.|[^`\\\\])*`)");
  parts.push(String.raw`(?<dec>@[\p{L}\w.]+)`);
  parts.push(String.raw`(?<num>\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)(?:[a-zA-Z%]{1,3})?\b)`);
  parts.push(String.raw`(?<ident>[\p{L}_$][\p{L}\p{N}_$]*)`);

  return new RegExp(parts.join("|"), cfg.caseInsensitive ? "giu" : "gu");
}

function peekNext(code: string, from: number): string {
  for (let i = from; i < code.length; i++) {
    if (!/\s/.test(code[i])) return code[i];
  }
  return "";
}

function highlightHtml(code: string): string {
  const regex = /<!--[\s\S]*?-->|<![^>\n]*|<\/?[A-Za-z][\w-]*|\/>|>|[\w-]+(?=\s*=)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g;
  let result = "";
  let lastIndex = 0;

  for (const match of code.matchAll(regex)) {
    result += escapeCode(code.slice(lastIndex, match.index));
    const token = match[0];
    let cls = "tok-prop";
    if (token.startsWith("<!--")) cls = "tok-com";
    else if (token.startsWith("<") || token === ">" || token === "/>") cls = "tok-tag";
    else if (token.startsWith('"') || token.startsWith("'")) cls = "tok-str";
    result += `<span class="${cls}">${escapeCode(token)}</span>`;
    lastIndex = match.index + token.length;
  }

  return result + escapeCode(code.slice(lastIndex));
}

export function highlightCode(code: string, lang = ""): string {
  const raw = String(lang || "").trim().toLowerCase();
  const normalized = ALIASES[raw] || raw;

  if (PLAIN_LANGS.has(normalized)) return escapeCode(code);
  if (normalized === "html") return highlightHtml(code);

  const cfg = getConfig(normalized);
  const tokensStringAsProp = normalized === "json" || normalized === "yaml" || normalized === "toml";
  const regex = buildTokenRegex(cfg);

  let result = "";
  let lastIndex = 0;
  let expectedName: string | null = null;
  let lastChar = "";

  for (const match of code.matchAll(regex)) {
    const gap = code.slice(lastIndex, match.index);
    result += escapeCode(gap);

    const trimmedGap = gap.replace(/\s+$/g, "");
    if (trimmedGap) {
      lastChar = trimmedGap[trimmedGap.length - 1];
      expectedName = null;
    }

    const token = match[0];
    const groups = match.groups ?? {};
    const end = match.index + token.length;
    let cls: string | null = null;

    if (groups.block || groups.line) {
      cls = "tok-com";
    } else if (groups.triple || groups.template) {
      cls = "tok-str";
    } else if (groups.str) {
      cls = tokensStringAsProp && peekNext(code, end) === ":" ? "tok-prop" : "tok-str";
    } else if (groups.dec) {
      cls = "tok-dec";
    } else if (groups.num) {
      cls = "tok-num";
    } else if (groups.ident) {
      const word = token;
      const lower = word.toLowerCase();
      const keywordHit = cfg.caseInsensitive ? cfg.keywords.has(lower) : cfg.keywords.has(word);
      const constHit = cfg.caseInsensitive ? cfg.constants.has(lower) : cfg.constants.has(word);
      const typeHit = cfg.caseInsensitive ? cfg.types.has(lower) : cfg.types.has(word);
      const next = peekNext(code, end);

      if (expectedName) {
        cls = expectedName === "fn" ? "tok-fn" : "tok-type";
        expectedName = null;
      } else if (keywordHit) {
        cls = "tok-kw";
        if (NAME_FUNCTION.has(lower)) expectedName = "fn";
        else if (NAME_TYPE.has(lower)) expectedName = "type";
      } else if (constHit) {
        cls = "tok-const";
      } else if (typeHit) {
        cls = "tok-type";
      } else if (lastChar === ".") {
        cls = next === "(" ? "tok-fn" : "tok-prop";
      } else if (cfg.propOnColon && next === ":") {
        cls = "tok-prop";
      } else if (next === "(") {
        cls = "tok-fn";
      } else if (cfg.capitalizeTypes && /^\p{Lu}/u.test(word)) {
        cls = "tok-type";
      }
    }

    result += cls ? `<span class="${cls}">${escapeCode(token)}</span>` : escapeCode(token);
    if (token) lastChar = token[token.length - 1];
    if (!groups.ident) expectedName = null;

    lastIndex = end;
  }

  return result + escapeCode(code.slice(lastIndex));
}
