const SAME_REQUIREMENT = 0.8;

/**
 * For each requirement of this run, the index of the same one in the last
 * run. The judge re-quotes the task on every run, and a re-quote may cut a
 * sentence or merge two bullets: the exact text wins, then, when `similar`
 * (the task's text is unchanged), the most alike one, each earlier requirement taken once. Numbers, symbols and negation
 * must match: "count > 10" never takes "count < 10"'s acceptance, nor "must
 * not export" the one of "must export".
 */
export function matchPrevious(
    now: string[],
    before: string[],
    { similar = true }: { similar?: boolean } = {},
): Array<number | undefined> {
    const taken = new Set<number>();
    const result: Array<number | undefined> = now.map(() => undefined);
    const byKey = new Map<string, number[]>();
    before.forEach((text, j) => {
        const key = requirementKey(text);
        byKey.set(key, [...(byKey.get(key) ?? []), j]);
    });
    now.forEach((text, i) => {
        const exact = byKey.get(requirementKey(text))?.shift();
        if (exact !== undefined) {
            taken.add(exact);
            result[i] = exact;
        }
    });
    if (!similar) {
        return result;
    }
    const pairs: Array<{ i: number; j: number; score: number }> = [];
    now.forEach((text, i) => {
        if (result[i] !== undefined) {
            return;
        }
        before.forEach((earlier, j) => {
            if (
                taken.has(j) ||
                signs(text) !== signs(earlier) ||
                negated(text) !== negated(earlier)
            ) {
                return;
            }
            const score = overlap(words(text), words(earlier));
            if (score >= SAME_REQUIREMENT) {
                pairs.push({ i, j, score });
            }
        });
    });
    for (const { i, j } of pairs.sort((a, b) => b.score - a.score)) {
        if (result[i] === undefined && !taken.has(j)) {
            taken.add(j);
            result[i] = j;
        }
    }
    return result;
}
function words(text: string): Set<string> {
    return new Set(
        requirementKey(text)
            .split(/[^\p{L}\p{N}]+/u)
            .filter((w) => w.length > 2),
    );
}

/** The numbers and comparison signs, which must agree for two texts to be one requirement. */
function signs(text: string): string {
    return (withoutLabel(text).match(/\d+(?:[.,]\d+)?|[<>=≤≥≠]+/g) ?? [])
        .sort()
        .join(' ');
}

/**
 * A label the judge puts before a requirement on one run and not the next:
 * "AC1:", "AC-2 –", "[R3]", "Requirement 4.", "1." or "2)". Its number is
 * the criterion's position, not part of what it asks, and counted as one it
 * kept "AC2: X" from ever matching "X" (QA of #2788). A number the
 * requirement itself starts with ("10 items per page", "1.5 s timeout")
 * has no label word and no separator after it, and stays.
 *
 * Joined to its word ("AC1", "AC-2", "RF#3", "R2"), one or two digits, or a
 * zero-padded number ("RF001", "REQ-001", common in pt-BR specs, QA of
 * #2804), are a position with or without a separator; three or four digits
 * not padded are one only before a separator ("RF100:"). Apart from its word
 * ("Requirement 4.", "Critério de aceite 1:") the number needs a separator,
 * so "AC 12 volts", "AC 220 volts" and "RF 100 MHz" stay. Bare, it needs
 * one too ("1.", "2)", "001."), and "100. Users" stays.
 *
 * It may sit behind a bullet, a checkbox or a quote ("- [ ] AC1:", "> AC1:")
 * and be in pt-BR ("CA1:", "RF01:", "Critério de aceite 1:") or Gherkin
 * ("Scenario 1:", "Cenário 2:") (#2804 review), or name a user story, use
 * case or test case ("US-001:", "UC-001:", "HU-001:", "CT001:",
 * "Requisito Funcional 001:") (#2821).
 */
// Each run of spaces sits after something it can't be (a bracket, a
// separator): two optional runs side by side made a long run of spaces
// take seconds to reject (CodeQL on #2804).
const LABEL_WORD = String.raw`(?:acceptance\s+criteri(?:on|a)|criteri(?:on|a)|crit[ée]rio(?:\s+de\s+(?:aceita[çc][ãa]o|aceite))?|cen[aá]rio|scenario|requirement|requisito(?:\s+funcional)?|req|ac|ca|rf|rnf|rn|us|uc|hu|ct)`;
const LABEL_SEPARATOR = String.raw`[:.)\-–—]`;
const LABEL = new RegExp(
    String.raw`^[\s•>-]*(?:\[[ xX]\]\s*)?(?:[[(]\s*)?(?:` +
        // Joined: "AC1", "AC-001", "RF#3", "R2", "RF100:".
        String.raw`(?:${LABEL_WORD}(?:\s*[-#]\s*)?|r)(?:(?:0\d{1,3}|\d{1,2})(?:\.\d{1,2})*(?:\s*[)\]])?(?:\s*${LABEL_SEPARATOR})?|\d{3,4}(?:\.\d{1,2})*(?:\s*[)\]])?\s*${LABEL_SEPARATOR})` +
        // Apart: "Requirement 4.", "ac 3:", "[AC 1]".
        String.raw`|${LABEL_WORD}\s+\d{1,4}(?:\.\d{1,2})*(?:\s*[)\]](?:\s*${LABEL_SEPARATOR})?|\s*${LABEL_SEPARATOR})` +
        // Bare: "1.", "2)", "(1)", "001.".
        String.raw`|(?:0\d{1,3}|\d{1,2})(?:\.\d{1,2})*\s*(?:[)\]](?:\s*[:.\-–—])?|[:.])` +
        String.raw`)\s+`,
    'iu',
);

/**
 * The requirement without its label, for matching only (never shown).
 * Emphasis markers go first ("**AC1:**", "`AC1`:"): matched inside the
 * pattern they would bring back the slow shape CodeQL flagged.
 */
export function withoutLabel(text: string): string {
    return text.replace(/[*_`]/g, '').replace(LABEL, '');
}

const NEGATION =
    /\b(?:not|no|never|none|nor|without|cannot|não|nao|nunca|sem|nenhum|nenhuma)\b|n['’]t\b/iu;

/** "Must export" and "must not export" share every word but are opposites. */
function negated(text: string): boolean {
    return NEGATION.test(text);
}

/** Shared words over the smaller text's words: a cut sentence still matches. */
function overlap(a: Set<string>, b: Set<string>): number {
    if (!a.size || !b.size) {
        return 0;
    }
    let shared = 0;
    for (const word of a) {
        if (b.has(word)) {
            shared += 1;
        }
    }
    return shared / Math.min(a.size, b.size);
}

/**
 * Requirements are matched by their text, ignoring case, spacing, the
 * punctuation around it ("reload" and "reload!") and a leading label
 * ("AC1: reload"). Symbols inside stay:
 * "count > 10" and "count < 10" are different requirements, and one must
 * not inherit the other's acceptance.
 */
export function requirementKey(text: string): string {
    return trimToWords(withoutLabel(text).toLowerCase().replace(/\s+/g, ' '));
}

const WORD_CHAR = /[\p{L}\p{N}]/u;

/**
 * The text from its first letter or digit to its last. A scan, not
 * `/[^\p{L}\p{N}]+$/`: that regex retries from every position, so a long
 * run of punctuation inside the text took seconds.
 */
function trimToWords(text: string): string {
    const chars = Array.from(text);
    const first = chars.findIndex((c) => WORD_CHAR.test(c));
    if (first < 0) {
        return '';
    }
    let last = chars.length - 1;
    while (!WORD_CHAR.test(chars[last])) {
        last -= 1;
    }
    return chars.slice(first, last + 1).join('');
}

export { signs };
