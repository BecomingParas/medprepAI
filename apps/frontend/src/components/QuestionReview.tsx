"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  optionsOf,
  readQuestionFeedback,
  type Question,
} from "@/lib/learning";

export function QuestionReview({ q }: { q: Question }) {
  const [open, setOpen] = useState(false);
  const canReviewAsAdmin = q.correct_index !== null && q.explanation !== null;
  const feedbackQuery = useQuery({
    queryKey: ["question-feedback", q.id],
    queryFn: () => readQuestionFeedback(q.id),
    enabled: open && !canReviewAsAdmin,
    staleTime: 30_000,
  });
  const correctIndex = canReviewAsAdmin
    ? q.correct_index
    : feedbackQuery.data?.correct_index;
  const explanation = canReviewAsAdmin
    ? q.explanation
    : feedbackQuery.data?.explanation;

  return (
    <article className="rounded-lg border bg-card p-5">
      <p className="text-xs font-medium text-accent">
        {q.subject} · {q.chapter} ·{" "}
        {q.provenance === "verified"
          ? `Verified · ${q.source_year}`
          : "Sample question"}
      </p>
      <h3 className="mt-3 font-semibold">{q.stem}</h3>
      {q.provenance === "verified" && q.source_url && (
        <a
          href={q.source_url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-xs text-accent underline"
        >
          View question source
        </a>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Hide answer" : "Review answer"}
        </Button>
        <Button asChild variant="ghost" size="sm">
          <Link href={`/practice?question=${encodeURIComponent(q.id)}`}>
            Practice question
          </Link>
        </Button>
      </div>
      {open && (
        <div className="study-enter mt-4 border-t pt-4">
          {correctIndex !== undefined && correctIndex !== null ? (
            <>
              <p className="font-medium text-success">
                {optionsOf(q)[correctIndex]}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {explanation}
              </p>
              {q.image_url && (
                <img
                  src={q.image_url}
                  alt={`Study diagram for ${q.stem}`}
                  className="mt-4 max-h-80 w-full rounded-lg object-contain"
                />
              )}
            </>
          ) : feedbackQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              {feedbackQuery.error instanceof Error
                ? feedbackQuery.error.message
                : "Could not load the answer."}
            </p>
          ) : feedbackQuery.isFetching ? (
            <p className="text-sm text-muted-foreground">
              Checking answer availability…
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Submit an answer to unlock the explanation.
            </p>
          )}
        </div>
      )}
    </article>
  );
}
