"use client";

import { useSearchParams } from "next/navigation";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Image,
  RotateCcw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeading, StudyEmpty } from "@/components/StudyUI";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generateVisual } from "@/lib/visuals.functions";
import {
  learningOptions,
  optionsOf,
  setBookmark,
  submitPracticeAnswer,
} from "@/lib/learning";

export default function Practice() {
  const { data } = useSuspenseQuery(learningOptions());
  const searchParams = useSearchParams();
  const search = {
    question: searchParams.get("question") ?? undefined,
    chapter: searchParams.get("chapter") ?? undefined,
    subject: searchParams.get("subject") ?? undefined,
  };
  const queryClient = useQueryClient();
  const practiceSubjects = [
    "All",
    ...new Set(data.questions.map((question) => question.subject).sort()),
  ];
  const [subject, setSubject] = useState(
    search.subject && practiceSubjects.includes(search.subject)
      ? search.subject
      : "All",
  );
  const [chapter, setChapter] = useState(search.chapter ?? "All");
  const [difficulty, setDifficulty] = useState("All");
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    is_correct: boolean;
    correct_index: number;
    explanation: string;
  } | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [visualError, setVisualError] = useState("");
  const [saveError, setSaveError] = useState("");
  const activeQuestion = useRef("");
  const questionStartedAt = useRef(Date.now());

  const list = useMemo(
    () =>
      data.questions.filter(
        (question) =>
          (subject === "All" || question.subject === subject) &&
          (chapter === "All" || question.chapter === chapter) &&
          (difficulty === "All" || question.difficulty === difficulty) &&
          question.stem.toLowerCase().includes(text.toLowerCase()),
      ),
    [data.questions, subject, chapter, difficulty, text],
  );
  const question = list[index];
  activeQuestion.current = question?.id ?? "";
  const chapters = [
    ...new Set(
      data.questions
        .filter((item) => subject === "All" || item.subject === subject)
        .map((item) => item.chapter),
    ),
  ].sort();

  useEffect(() => {
    if (!search.question) return;
    const questionIndex = list.findIndex(
      (item) => item.id === search.question,
    );
    if (questionIndex >= 0) setIndex(questionIndex);
  }, [list, search.question]);

  function reset(nextIndex: number) {
    setIndex(nextIndex);
    setPicked(null);
    setFeedback(null);
    setImage(null);
    setVisualError("");
    setSaveError("");
    setBusy(false);
    questionStartedAt.current = Date.now();
  }

  async function diagram() {
    if (!question) return;
    const questionId = question.id;
    setBusy(true);
    setVisualError("");
    try {
      const generated = await generateVisual({ data: { questionId } });
      if (activeQuestion.current === questionId) setImage(generated.imageUrl);
    } catch (error) {
      if (activeQuestion.current === questionId) {
        setVisualError(
          error instanceof Error
            ? error.message
            : "Diagram unavailable. The written explanation remains available.",
        );
      }
    } finally {
      if (activeQuestion.current === questionId) setBusy(false);
    }
  }

  async function submitAnswer(selectedIndex: number) {
    if (!question || saving) return;
    setPicked(selectedIndex);
    setSaving(true);
    setSaveError("");
    try {
      const result = await submitPracticeAnswer(
        question.id,
        selectedIndex,
        Math.max(0, Math.min(Date.now() - questionStartedAt.current, 3600000)),
      );
      setFeedback(result);
      void queryClient.invalidateQueries({ queryKey: ["learning"] });
      void queryClient.invalidateQueries({
        queryKey: ["dashboard-analytics"],
      });
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Your answer could not be saved. Please try again.",
      );
    } finally {
      setSaving(false);
      setImage(question.image_url);
    }
  }

  async function retrySave() {
    if (picked === null) return;
    await submitAnswer(picked);
  }

  const saved =
    question &&
    data.bookmarks.some((bookmark) => bookmark.question_id === question.id);

  async function toggleBookmark() {
    if (!question) return;
    try {
      await setBookmark(question.id, !saved);
      void queryClient.invalidateQueries({ queryKey: ["learning"] });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update saved questions.",
      );
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Build your understanding"
        title="Question practice"
        description="One question. One clearer concept."
        action={
          <p className="text-xs text-muted-foreground">
            {list.length} matching questions · Samples unless verified
          </p>
        }
      />
      <div className="my-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input
            aria-label="Search questions"
            placeholder="Search questions…"
            className="h-10 bg-card pl-9"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              reset(0);
            }}
          />
        </div>
        <Select
          value={subject}
          onValueChange={(value) => {
            setSubject(value);
            setChapter("All");
            reset(0);
          }}
        >
          <SelectTrigger aria-label="Subject">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {practiceSubjects.map((value) => (
              <SelectItem key={value} value={value}>
                {value === "All" ? "All subjects" : value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={chapter}
          onValueChange={(value) => {
            setChapter(value);
            reset(0);
          }}
        >
          <SelectTrigger aria-label="Chapter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All chapters</SelectItem>
            {chapters.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={difficulty}
          onValueChange={(value) => {
            setDifficulty(value);
            reset(0);
          }}
        >
          <SelectTrigger aria-label="Difficulty">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["All", "easy", "medium", "hard"].map((value) => (
              <SelectItem key={value} value={value}>
                {value === "All" ? "All difficulties" : value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!question ? (
        <StudyEmpty
          icon={Search}
          title="No questions match these filters"
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSubject("All");
                setChapter("All");
                setDifficulty("All");
                setText("");
                reset(0);
              }}
            >
              Clear filters
            </Button>
          }
        >
          Try another chapter or a broader search.
        </StudyEmpty>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
          <section className="rounded-lg border bg-card p-5 shadow-card md:p-7">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-accent">
                {question.subject} · {question.chapter}
              </p>
              <Button
                variant="ghost"
                size="icon"
                aria-label={saved ? "Unsave question" : "Save question"}
                title={saved ? "Remove bookmark" : "Bookmark question"}
                onClick={() => void toggleBookmark()}
              >
                {saved ? (
                  <BookmarkCheck className="text-accent" />
                ) : (
                  <Bookmark />
                )}
              </Button>
            </div>
            <p className="mt-3 text-[10px] uppercase text-muted-foreground">
              {question.difficulty} ·{" "}
              {question.source_origin === "AI_GENERATED"
                ? "AI-generated practice · not a past paper"
                : question.provenance === "verified"
                  ? `Verified source · ${question.source_year}`
                  : "Sample question"}{" "}
              · {index + 1} / {list.length}
            </p>
            <h2 className="mt-5 text-xl font-bold leading-relaxed">
              {question.stem}
            </h2>
            <div className="mt-6 space-y-3">
              {optionsOf(question).map((option, optionIndex) => {
                const isSelected = picked === optionIndex;
                const className =
                  feedback && picked !== null
                    ? optionIndex === feedback.correct_index
                      ? "border-success bg-success/10"
                      : isSelected
                        ? "border-destructive bg-destructive/10"
                        : "opacity-60"
                    : isSelected
                      ? "border-primary bg-primary/10"
                      : "";
                return (
                  <Button
                    key={optionIndex}
                    variant="outline"
                    aria-pressed={isSelected}
                    disabled={picked !== null || saving}
                    onClick={() => void submitAnswer(optionIndex)}
                    className={`study-option w-full gap-3 border px-4 py-3 ${className}`}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-md border bg-muted/60 text-xs font-bold">
                      {"ABCD"[optionIndex]}
                    </span>
                    <span>{option}</span>
                  </Button>
                );
              })}
            </div>
            {saveError && (
              <div role="alert" className="mt-4 text-sm text-destructive">
                {saveError}
                <Button
                  variant="link"
                  disabled={saving}
                  onClick={() => void retrySave()}
                >
                  Retry saving
                </Button>
              </div>
            )}
            <div className="mt-7 flex items-center justify-between border-t pt-5">
              <Button
                variant="ghost"
                disabled={index === 0 || saving}
                onClick={() => reset(index - 1)}
              >
                <ArrowLeft /> Previous
              </Button>
              <Button
                disabled={index === list.length - 1 || saving}
                onClick={() => reset(index + 1)}
              >
                Next <ArrowRight />
              </Button>
            </div>
            {question.provenance === "verified" && question.source_url && (
              <a
                href={question.source_url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 block text-xs text-accent underline"
              >
                Source: {question.source_title} ({question.source_year})
              </a>
            )}
          </section>

          <section className="border-t pt-6 xl:border-l xl:border-t-0 xl:pl-7">
            {picked === null ? (
              <div className="flex min-h-96 flex-col items-center justify-center text-center">
                <div className="grid size-16 place-items-center rounded-full bg-accent/10 text-accent">
                  <Image className="size-7" />
                </div>
                <h2 className="mt-5 font-semibold">Your concept, explained</h2>
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  The answer and study visual appear after your attempt.
                </p>
              </div>
            ) : !feedback ? (
              <div className="flex min-h-96 flex-col items-center justify-center text-center">
                <h2 className="font-semibold">
                  {saving ? "Checking your answer…" : "Answer not submitted"}
                </h2>
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  {saving
                    ? "Your result will appear when the server confirms the submission."
                    : "Retry the submission to record this answer and see the explanation."}
                </p>
              </div>
            ) : (
              <>
                <p
                  role="status"
                  className={`text-lg font-bold ${
                    feedback.is_correct ? "text-success" : "text-destructive"
                  }`}
                >
                  {feedback.is_correct
                    ? "Correct — well done!"
                    : "Let’s revisit this concept"}
                </p>
                <p className="mt-2 text-sm font-medium">
                  Answer: {optionsOf(question)[feedback.correct_index]}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {feedback.explanation}
                </p>
                <div className="mt-6 overflow-hidden rounded-lg border bg-muted/40">
                  {image ? (
                    <img
                      src={image}
                      alt={`Diagram explaining ${question.stem}`}
                      className="aspect-square w-full object-contain"
                    />
                  ) : (
                    <div className="grid min-h-56 place-items-center px-6 py-8 text-center">
                      <div>
                        <Image className="mx-auto size-8 text-accent" />
                        <Button
                          className="mt-4"
                          variant="outline"
                          disabled={busy}
                          onClick={() => void diagram()}
                        >
                          {busy
                            ? "Drawing your diagram…"
                            : visualError
                              ? "Retry diagram"
                              : "Generate study diagram"}
                        </Button>
                        <p className="mt-3 text-xs text-muted-foreground">
                          AI-generated illustration · check against your textbook
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {visualError && (
                  <p role="alert" className="mt-3 text-sm text-destructive">
                    {visualError} The written explanation remains available.
                  </p>
                )}
                <Button
                  variant="ghost"
                  className="mt-4"
                  onClick={() => reset(index)}
                  disabled={saving}
                >
                  <RotateCcw /> Try again
                </Button>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
