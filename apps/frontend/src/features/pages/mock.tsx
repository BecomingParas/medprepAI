"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Clock, ListChecks, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/StudyUI";
import {
  startMockExam,
  startMecGroupIMockExam,
  submitMockExam,
  type MockExamResult,
  type StartedMockExam,
} from "@/lib/learning";

export default function MockPage() {
  const queryClient = useQueryClient();
  const [exam, setExam] = useState<StartedMockExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<MockExamResult | null>(null);
  const [left, setLeft] = useState(0);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const submit = useCallback(async () => {
    if (!exam || result || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const submitted = await submitMockExam(
        exam.attemptId,
        Object.entries(answers).map(([examQuestionId, selectedIndex]) => ({
          examQuestionId,
          selectedIndex,
        })),
      );
      setResult(submitted);
      void queryClient.invalidateQueries({ queryKey: ["learning"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard-analytics"] });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit your mock exam.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [answers, exam, queryClient, result]);

  useEffect(() => {
    if (!exam || result || submitting) return;
    if (left <= 0) {
      void submit();
      return;
    }
    const timer = window.setTimeout(() => setLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [exam, left, result, submit, submitting]);

  async function begin(questionCount: number) {
    setStarting(true);
    try {
      const started = await startMockExam(questionCount);
      setExam(started);
      setAnswers({});
      setResult(null);
      setLeft(started.durationSeconds);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start your mock exam.",
      );
    } finally {
      setStarting(false);
    }
  }

  async function beginMecGroupI() {
    setStarting(true);
    try {
      const started = await startMecGroupIMockExam();
      setExam(started);
      setAnswers({});
      setResult(null);
      setLeft(started.durationSeconds);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start the MEC Group I exam.",
      );
    } finally {
      setStarting(false);
    }
  }

  function reset() {
    setExam(null);
    setAnswers({});
    setResult(null);
    setLeft(0);
  }

  const minutes = String(Math.floor(left / 60)).padStart(2, "0");
  const seconds = String(left % 60).padStart(2, "0");

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-3xl px-5 py-10">
        {!exam ? (
          <div>
            <PageHeading
              eyebrow="Put your preparation to the test"
              title="Mock exams"
              description="Timed, mixed PCB practice using active questions from your question bank."
            />
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-b pb-7 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <Clock className="size-4 text-accent" /> 1 minute per question
              </span>
              <span className="flex items-center gap-2">
                <Shuffle className="size-4 text-accent" /> Mixed PCB
              </span>
              <span className="flex items-center gap-2">
                <ListChecks className="size-4 text-accent" /> Four-option MCQs
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-accent" /> Review answers after submission
              </span>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[5, 10, 15].map((count) => (
                <article
                  key={count}
                  className="flex flex-col rounded-lg border bg-card p-6 shadow-card"
                >
                  <ListChecks className="size-6 text-accent" strokeWidth={1.5} />
                  <h2 className="mt-5 text-lg font-semibold">{count} questions</h2>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {count} minutes · Randomized from active questions
                  </p>
                  <Button
                    className="mt-6 w-full justify-between"
                    variant={count === 10 ? "default" : "outline"}
                    disabled={starting}
                    onClick={() => void begin(count)}
                  >
                    {starting ? "Starting…" : "Start exam"} <ArrowRight />
                  </Button>
                </article>
              ))}
            </div>
            <article className="mt-5 flex flex-col gap-5 rounded-lg border border-accent/40 bg-accent/5 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  MEC Group I · third revision
                </p>
                <h2 className="mt-2 text-xl font-bold">Full-length entrance mock</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  200 blueprint-weighted questions · 180 minutes · +1 correct,
                  −0.25 incorrect, 0 unanswered · 50:30:20 cognitive mix.
                  Only approved, topic-mapped questions are included.
                </p>
              </div>
              <Button
                className="shrink-0"
                disabled={starting}
                onClick={() => void beginMecGroupI()}
              >
                {starting ? "Preparing…" : "Start MEC mock"} <ArrowRight />
              </Button>
            </article>
          </div>
        ) : (
          <div>
            <div className="sticky top-[84px] z-10 flex items-center justify-between rounded-lg border bg-card p-4">
              {result ? (
                <p className="font-display text-2xl font-bold">
                  {exam.blueprintCode
                    ? `Score: ${result.scoreValue.toFixed(2)} / ${result.totalQuestions} marks`
                    : `Score: ${result.score} / ${result.totalQuestions}`}
                </p>
              ) : (
                <p
                  className={`font-display text-2xl font-bold ${
                    left < 60 ? "text-destructive" : ""
                  }`}
                >
                  {minutes}:{seconds}
                </p>
              )}
              {result ? (
                <Button onClick={reset}>New exam</Button>
              ) : (
                <Button onClick={() => void submit()} disabled={submitting}>
                  {submitting
                    ? "Submitting…"
                    : `Submit (${Object.keys(answers).length}/${exam.questions.length})`}
                </Button>
              )}
            </div>
            {exam.blueprintCode && (
              <p className="mt-3 text-xs text-muted-foreground">
                Correct {exam.correctMark} · Incorrect {exam.incorrectMark} · Unanswered {exam.unansweredMark}
                {result && ` · ${result.correctCount} correct, ${result.incorrectCount} incorrect, ${result.unansweredCount} unanswered`}
              </p>
            )}
            <ol className="mt-6 space-y-6">
              {exam.questions.map((question, index) => {
                const answer = result?.questions.find(
                  (entry) => entry.examQuestionId === question.id,
                );
                return (
                  <li key={question.id} className="rounded-lg border bg-card p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Q{index + 1} · {question.subject} · {question.chapter}
                    </p>
                    <p className="mt-2 text-lg font-semibold">{question.stem}</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {question.options.map((option, optionIndex) => {
                        const selected = answers[question.id] === optionIndex;
                        const correctAnswer = answer?.correctIndex === optionIndex;
                        const incorrectSelection =
                          selected && answer?.isCorrect === false;
                        const className = result
                          ? correctAnswer
                            ? "border-success bg-success/10"
                            : incorrectSelection
                              ? "border-destructive bg-destructive/10"
                              : "opacity-60"
                          : selected
                            ? "border-primary bg-primary/10"
                            : "hover:border-primary";
                        return (
                          <Button
                            variant="outline"
                            aria-pressed={selected}
                            key={optionIndex}
                            disabled={Boolean(result) || submitting}
                            onClick={() =>
                              setAnswers((current) => ({
                                ...current,
                                [question.id]: optionIndex,
                              }))
                            }
                            className={`study-option h-auto min-h-12 justify-start whitespace-normal border px-4 py-3 text-left text-sm ${className}`}
                          >
                            <b className="grid size-6 shrink-0 place-items-center rounded border bg-muted text-xs">
                              {"ABCD"[optionIndex]}.
                            </b>
                            {option}
                          </Button>
                        );
                      })}
                    </div>
                    {result && (
                      <p className="mt-3 text-sm text-muted-foreground">
                        {answer?.isCorrect === null || answer?.isCorrect === undefined
                          ? "Not answered."
                          : answer.isCorrect
                            ? "Correct. "
                            : "Incorrect. "}
                        {answer?.explanation}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </main>
    </div>
  );
}
