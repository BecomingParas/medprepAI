"use client";

import Link from "next/link";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, StudyEmpty, StudySegments } from "@/components/StudyUI";
import { dashboardAnalyticsOptions } from "@/lib/learning";

const periods = {
  "7 days": "7d",
  "30 days": "30d",
  "All time": "all",
} as const;

export default function Performance() {
  const [range, setRange] = useState<keyof typeof periods>("All time");
  const { data: analytics } = useSuspenseQuery(
    dashboardAnalyticsOptions(periods[range]),
  );
  const subjects = [...new Set([
    "Biology",
    "Physics",
    "Chemistry",
    ...analytics.subjectAccuracy.map((entry) => entry.name),
  ])].map((subject) => {
    const summary = analytics.subjectAccuracy.find(
      (entry) => entry.name === subject,
    );
    return {
      subject,
      accuracy: summary?.accuracy ?? 0,
      attempts: summary?.attempts ?? 0,
    };
  });
  const chapters = [...analytics.chapterAccuracy].sort(
    (left, right) => left.accuracy - right.accuracy,
  );
  const mecTopics = [...analytics.mecTopicAccuracy].sort(
    (left, right) => left.accuracy - right.accuracy,
  );
  const accuracy =
    analytics.overallAccuracy === null
      ? "No activity yet"
      : `${analytics.overallAccuracy}% accuracy`;

  return (
    <>
      <PageHeading
        eyebrow="Your effort, in perspective"
        title="Performance"
        description={`${analytics.totalQuestionsAttempted.toLocaleString()} attempts · ${accuracy}`}
        action={
          <StudySegments
            values={["7 days", "30 days", "All time"]}
            value={range}
            onChange={(value) => setRange(value as keyof typeof periods)}
            label="Performance period"
          />
        }
      />
      {!analytics.totalQuestionsAttempted ? (
        <div className="my-10">
          <StudyEmpty
            icon={ChartNoAxesCombined}
            title="No practice in this period"
            action={
              <Button asChild>
                <Link href="/practice">Start practice</Link>
              </Button>
            }
          >
            Your results will appear here after you answer questions.
          </StudyEmpty>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {subjects.map((subject) => (
              <article
                key={subject.subject}
                className="rounded-lg border bg-card p-5"
              >
                <p className="text-sm font-semibold">{subject.subject}</p>
                <p className="mt-3 font-display text-3xl font-bold">
                  {subject.attempts ? `${subject.accuracy}%` : "—"}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {subject.attempts} attempts
                </p>
              </article>
            ))}
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <section className="min-w-0 border-t pt-6">
              <h2 className="font-semibold">Daily accuracy</h2>
              <div
                className="mt-5 h-64 w-full"
                role="img"
                aria-label="Daily accuracy trend from your actual attempts"
              >
                <ResponsiveContainer>
                  <LineChart data={analytics.dailyTrend}>
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        borderColor: "var(--border)",
                        color: "var(--foreground)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="accuracy"
                      name="Accuracy (%)"
                      stroke="var(--accent)"
                      strokeWidth={3}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="min-w-0 border-t pt-6">
              <h2 className="font-semibold">Subject comparison</h2>
              <div
                className="mt-5 h-64 w-full"
                role="img"
                aria-label="Accuracy by subject"
              >
                <ResponsiveContainer>
                  <BarChart data={subjects}>
                    <XAxis
                      dataKey="subject"
                      tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        borderColor: "var(--border)",
                        color: "var(--foreground)",
                      }}
                    />
                    <Bar
                      dataKey="accuracy"
                      name="Accuracy (%)"
                      fill="var(--primary)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
          <section className="mt-10">
            <h2 className="text-xl font-bold">Chapter breakdown</h2>
            {chapters.length ? (
              <div className="mt-4 overflow-x-auto rounded-lg border">
                <table className="study-table w-full text-left text-sm">
                  <thead className="border-b text-xs text-muted-foreground">
                    <tr>
                      <th className="py-3">Chapter</th>
                      <th>Attempts</th>
                      <th>Accuracy</th>
                      <th>
                        <span className="sr-only">Revision</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {chapters.map((chapter) => (
                      <tr
                        key={`${chapter.subject}-${chapter.chapter}`}
                        className="border-b"
                      >
                        <td className="py-4 pr-3">
                          {chapter.subject} · {chapter.chapter}
                        </td>
                        <td>{chapter.attempts}</td>
                        <td
                          className={
                            chapter.accuracy < 60
                              ? "text-destructive"
                              : "text-success"
                          }
                        >
                          {chapter.accuracy}%
                        </td>
                        <td>
                          <Button asChild size="sm" variant="ghost">
                            <Link
                              href={`/practice?subject=${encodeURIComponent(chapter.subject)}&chapter=${encodeURIComponent(chapter.chapter)}`}
                            >
                              Revise
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                Chapter analytics will appear when question metadata is available.
              </p>
            )}
          </section>
          {(mecTopics.length > 0 ||
            analytics.cognitiveLevelAccuracy.length > 0) && (
            <section className="mt-10">
              <h2 className="text-xl font-bold">MEC Group I performance</h2>
              <div className="mt-4 grid gap-5 lg:grid-cols-2">
                <div className="rounded-lg border bg-card p-5">
                  <h3 className="font-semibold">Cognitive levels</h3>
                  {analytics.cognitiveLevelAccuracy.length ? (
                    <ul className="mt-3 space-y-3">
                      {analytics.cognitiveLevelAccuracy.map((entry) => (
                        <li
                          key={entry.level}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span>{entry.level.toLowerCase()}</span>
                          <span className="text-muted-foreground">
                            {entry.accuracy}% · {entry.attempts} attempts
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Cognitive-level results appear after classified questions are attempted.
                    </p>
                  )}
                </div>
                <div className="rounded-lg border bg-card p-5">
                  <h3 className="font-semibold">Mapped MEC topics</h3>
                  {mecTopics.length ? (
                    <ul className="mt-3 space-y-3">
                      {mecTopics.map((entry) => (
                        <li
                          key={entry.topicCode}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="min-w-0 truncate">
                            {entry.topicCode.split('/').slice(-2).join(' · ').replace(/-/g, ' ')}
                          </span>
                          <span className="shrink-0 text-muted-foreground">
                            {entry.accuracy}% · {entry.attempts} attempts
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Topic results appear after mapped MEC questions are attempted.
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
