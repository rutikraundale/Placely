"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent } from "react";
import { FileText, History } from "lucide-react";
import type { PracticeProblem } from "@/data/dsaData";
import { CodeEditorPane } from "./CodeEditorPane";
import { ProblemStatementPane } from "./ProblemStatementPane";
import type { Problem } from "@/services/problemService";
import { useCodeExecution } from "@/hooks/useCodeExecution";
import { SubmissionResultPanel } from "./SubmissionResultPanel";
import { SubmissionHistoryPanel } from "./SubmissionHistoryPanel";

const paneMinimumWidth = 320;
const dividerWidth = 8;

export function ProblemSolvePage({ problem, problemDetails }: { problem: PracticeProblem; problemDetails?: Problem }) {
  const [leftPaneWidth, setLeftPaneWidth] = useState(45);
  const [isResultPanelOpen, setIsResultPanelOpen] = useState(false);
  const [resultMode, setResultMode] = useState<"execution" | "submission">("execution");
  const [problemPaneTab, setProblemPaneTab] = useState<"description" | "submissions">("description");
  const isDragging = useRef(false);
  const workspaceRef = useRef<HTMLElement | null>(null);
  const {
    execution,
    connectionStatus,
    isBusy,
    run,
    submission,
    isSubmitting,
    submit,
  } = useCodeExecution();
  const hasResultActivity =
    execution.status !== "idle" ||
    submission.status !== "idle";

  const resizeProblemPane = (pointerX: number) => {
    const bounds = workspaceRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width < paneMinimumWidth * 2 + dividerWidth) return;
    const maxWidth = bounds.width - dividerWidth - paneMinimumWidth;
    const nextWidth = Math.min(maxWidth, Math.max(paneMinimumWidth, pointerX - bounds.left));
    setLeftPaneWidth((nextWidth / bounds.width) * 100);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (isDragging.current) resizeProblemPane(event.clientX);
  };

  const handleSeparatorKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const bounds = workspaceRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width < paneMinimumWidth * 2 + dividerWidth) return;
    const direction = event.key === "ArrowRight" ? 1 : -1;
    resizeProblemPane(bounds.left + (bounds.width * leftPaneWidth) / 100 + direction * 24);
  };

  const handleRun = useCallback((code: string, language: Parameters<typeof run>[0]["language"]) => {
    setResultMode("execution");
    setIsResultPanelOpen(true);
    void run({ code, language, input: "", problemId: problemDetails?._id ?? "" });
  }, [problemDetails?._id, run]);

  const handleSubmit = useCallback((
    studentCode: string,
    language: Parameters<typeof submit>[0]["language"],
  ) => {
    setResultMode("submission");
    setIsResultPanelOpen(true);
    void submit({
      problemId: problemDetails?._id ?? "",
      studentCode,
      language,
    });
  }, [problemDetails?._id, submit]);

  useEffect(() => {
    if (!isResultPanelOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsResultPanelOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isResultPanelOpen]);

  return (
    <main
      ref={workspaceRef}
      style={{ "--problem-pane-width": `${leftPaneWidth}%` } as CSSProperties}
      className="grid h-full min-h-0 grid-cols-1 grid-rows-[45%_55%] overflow-hidden rounded-cards border border-graphite bg-abyss lg:grid-cols-[minmax(320px,var(--problem-pane-width))_8px_minmax(320px,1fr)] lg:grid-rows-1"
      onPointerMove={handlePointerMove}
      onPointerUp={() => { isDragging.current = false; }}
      onPointerCancel={() => { isDragging.current = false; }}
    >
      <div
        className="relative flex min-h-0 min-w-0 flex-col"
      >
        <div role="tablist" aria-label="Problem details" className="flex shrink-0 items-center gap-1 border-b border-graphite bg-surface px-3 pt-2">
          <button
            type="button"
            role="tab"
            aria-selected={problemPaneTab === "description"}
            onClick={() => setProblemPaneTab("description")}
            className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lavender ${
              problemPaneTab === "description"
                ? "border-lavender text-bright-gray"
                : "border-transparent text-muted-gray hover:text-medium-gray"
            }`}
          >
            <FileText aria-hidden="true" className="size-4" />
            Description
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={problemPaneTab === "submissions"}
            onClick={() => setProblemPaneTab("submissions")}
            className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lavender ${
              problemPaneTab === "submissions"
                ? "border-lavender text-bright-gray"
                : "border-transparent text-muted-gray hover:text-medium-gray"
            }`}
          >
            <History aria-hidden="true" className="size-4" />
            Submissions
          </button>
        </div>
        <div className="min-h-0 flex-1">
          {problemPaneTab === "description" ? (
            <ProblemStatementPane problem={problemDetails ? {
              ...problemDetails,
              difficulty: problemDetails.difficulty,
              status: "unsolved",
            } : problem} />
          ) : (
            <SubmissionHistoryPanel
              problemId={problemDetails?._id}
              isActive={problemPaneTab === "submissions"}
              refreshKey={submission.result?.submissionId ?? ""}
            />
          )}
        </div>
        {!isResultPanelOpen && hasResultActivity && (
          <button
            type="button"
            onClick={() => setIsResultPanelOpen(true)}
            className="absolute right-3 top-3 z-10 rounded-buttons border border-graphite bg-surface px-3 py-2 text-xs font-medium text-medium-gray shadow-subtle transition-colors hover:border-lavender hover:text-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender"
          >
            Show {resultMode === "submission" ? "Submission" : "Execution"} Result
          </button>
        )}
        <SubmissionResultPanel
          isOpen={isResultPanelOpen}
          onClose={() => setIsResultPanelOpen(false)}
          mode={resultMode}
          execution={execution}
          connectionStatus={connectionStatus}
          isRunning={isBusy}
          submission={submission}
          isSubmitting={isSubmitting}
          testCaseInputs={problemDetails?.testCases.map((testCase) => testCase.input)}
        />
      </div>
      <div
        role="separator"
        aria-label="Resize problem and editor panes"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(leftPaneWidth)}
        aria-valuetext={`Problem panel ${Math.round(leftPaneWidth)}% of workspace`}
        tabIndex={0}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          isDragging.current = true;
        }}
        onKeyDown={handleSeparatorKeyDown}
        className="hidden w-2 touch-none cursor-col-resize bg-graphite/70 transition-colors hover:bg-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lavender lg:block"
      />
      <div className="min-h-0 min-w-0">
        <CodeEditorPane
          starterCode={problemDetails?.starterCode}
          onRun={handleRun}
          onSubmit={handleSubmit}
          isRunning={isBusy}
          isSubmitting={isSubmitting}
        />
      </div>
    </main>
  );
}
