/** @jest-environment jsdom */
/* QA #2671 retest: web PR page adapter + right rail, fed with the real QA API
 * payloads of three reviewed PRs (GitHub #13 rename-only, GitHub #12, GitLab !12). */
import * as fs from "fs";
import { render, screen, fireEvent } from "@testing-library/react";
import { adaptForTryDiffViewer } from "./adapt";
import { RightSidebar } from "./RightSidebar";

const DIR = process.env.QA_DIR as string;
const OUT = process.env.QA_OUT as string;
const results: Record<string, any> = {};
afterAll(() => fs.writeFileSync(OUT, JSON.stringify(results, null, 2)));

const cases: Array<[string, string]> = [
    ["github_13_rename_only", "api_sugs_jr-claude-github_13.json"],
    ["github_12_mixed", "api_sugs_jr-claude-github_12.json"],
    ["gitlab_12_mixed", "api_sugs_jr-claude-gitlab_12.json"],
];

describe("QA2671 web retest", () => {
    it.each(cases)("%s", (name, file) => {
        const body = JSON.parse(fs.readFileSync(`${DIR}/${file}`, "utf8"));
        const s = (body.data ?? body).suggestions;
        const { issues } = (adaptForTryDiffViewer as any)({ patchFiles: [], suggestions: s.files ?? [], prLevelSuggestions: s.prLevel ?? [] });
        // Same derivations as page.client.tsx ReviewLayout.
        const bugCount = issues.filter((i: any) => ["critical", "high"].includes(String(i.severity).toLowerCase())).length;
        const hasFindings = issues.length > 0;
        let rail: any = null;
        if (hasFindings) {
            const { container, unmount, rerender } = render(
                <RightSidebar pr={undefined as any} issues={issues} isCompleted onJumpToIssue={() => {}} activeIssueId={null as any} />,
            );
            const rowEls = Array.from(container.querySelectorAll("li button"));
            const rows = rowEls.map((b) => { const ps = b.querySelectorAll("p"); return `${(ps[0]?.textContent ?? "").slice(0, 70)} … [${ps[ps.length - 1]?.textContent ?? ""}]`; });
            const prLevelRow = issues.find((i: any) => !i.file);
            let activeClass: string | null = null;
            if (prLevelRow) {
                rerender(<RightSidebar pr={undefined as any} issues={issues} isCompleted onJumpToIssue={() => {}} activeIssueId={prLevelRow.id} />);
                const p = Array.from(container.querySelectorAll("li button p")).find((el) => el.textContent?.includes(prLevelRow.message.slice(0, 30)));
                activeClass = p?.getAttribute("class") ?? null;
            }
            rail = { rows, prLevelLabelShown: rows.filter((r) => r?.includes("PR-level comment")).length, activePrLevelClassHasPreWrap: activeClass ? /whitespace-pre-wrap/.test(activeClass) : null };
            unmount();
        }
        results[name] = {
            apiFiles: (s.files ?? []).length,
            apiPrLevel: (s.prLevel ?? []).length,
            issues: issues.map((i: any) => ({ file: i.file || "(PR-level)", line: i.line, severity: i.severity, category: i.category, msg: String(i.message).slice(0, 60) })),
            counts: { findingsTotal: issues.length, bugs: bugCount, flags: issues.length - bugCount, hasFindings },
            rail,
            nothingToFlag: !hasFindings,
        };
    });
});
