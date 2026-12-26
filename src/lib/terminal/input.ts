import { COMMAND_NAMES } from "./commands";
import { lookup, resolvePath, type FsDir, type Path } from "./filesystem";

export interface Completion {
  value: string;
  /** Shown to the user when more than one match remains. */
  candidates: string[];
}

function commonPrefix(values: string[]): string {
  if (values.length === 0) return "";
  let prefix = values[0];
  for (const v of values.slice(1)) {
    while (!v.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

/** Tab completion for command names (first word) and simulated paths. */
export function complete(input: string, cwd: Path, fs: FsDir): Completion {
  const lastSpace = input.lastIndexOf(" ");
  const head = input.slice(0, lastSpace + 1);
  const word = input.slice(lastSpace + 1);
  const isCommand = head.trim() === "";

  if (isCommand) {
    const matches = COMMAND_NAMES.filter((c) => c.startsWith(word)).sort();
    if (matches.length === 1) return { value: `${matches[0]} `, candidates: [] };
    const prefix = commonPrefix(matches);
    return { value: prefix.length > word.length ? prefix : input, candidates: matches.length > 1 ? matches : [] };
  }

  const slash = word.lastIndexOf("/");
  const dirPart = slash >= 0 ? word.slice(0, slash + 1) : "";
  const partial = slash >= 0 ? word.slice(slash + 1) : word;
  const dirPath = resolvePath(cwd, dirPart === "" ? "" : dirPart);
  if (!dirPath) return { value: input, candidates: [] };
  const found = lookup(fs, dirPath);
  if (!found.ok || found.node.type !== "dir") return { value: input, candidates: [] };

  const matches = found.node.children
    .filter((c) => c.name.startsWith(partial) && (partial.startsWith(".") || !c.name.startsWith(".")))
    .map((c) => (c.type === "dir" ? `${c.name}/` : c.name))
    .sort();

  if (matches.length === 0) return { value: input, candidates: [] };
  if (matches.length === 1) {
    const m = matches[0];
    return { value: `${head}${dirPart}${m}${m.endsWith("/") ? "" : " "}`, candidates: [] };
  }
  const prefix = commonPrefix(matches);
  return {
    value: prefix.length > partial.length ? `${head}${dirPart}${prefix}` : input,
    candidates: matches,
  };
}

export interface HistoryCursor {
  /** null means the user is editing a fresh line (the draft). */
  index: number | null;
  value: string;
}

/** Up/Down history navigation that preserves the in-progress draft. */
export function navigateHistory(
  history: string[],
  cursor: HistoryCursor,
  direction: "up" | "down",
  draft: string,
): HistoryCursor {
  if (history.length === 0) return cursor;
  if (direction === "up") {
    const index = cursor.index === null ? history.length - 1 : Math.max(0, cursor.index - 1);
    return { index, value: history[index] };
  }
  if (cursor.index === null) return cursor;
  if (cursor.index >= history.length - 1) return { index: null, value: draft };
  const index = cursor.index + 1;
  return { index, value: history[index] };
}
