import Link from "next/link";
import {
  Award,
  BookOpenCheck,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import {
  ACHIEVEMENT_DEFINITIONS,
  DAILY_GOAL_LIMITS,
  DEFAULT_DAILY_GOAL_TARGETS,
  LEVEL_TITLES,
  XP_RULES,
  xpThresholdForLevel,
} from "@/lib/gamification/rules";

const SECTIONS = [
  { id: "overview", label: "At a glance" },
  { id: "xp", label: "Earning XP" },
  { id: "topics", label: "Completing topics" },
  { id: "exams", label: "Completing exams" },
  { id: "daily-goals", label: "Daily goals" },
  { id: "streaks", label: "Streaks" },
  { id: "achievements", label: "Achievements" },
  { id: "levels", label: "Levels" },
  { id: "not-counted", label: "What does not count" },
] as const;

const LEVELS = LEVEL_TITLES.map((title, index) => ({
  level: index + 1,
  title,
  startsAt: xpThresholdForLevel(index + 1),
}));

const GLANCE_RULES = [
  {
    icon: Zap,
    label: "First correct answer",
    value: `${XP_RULES.firstCorrectAnswer} XP`,
    detail: `Repeat correct answers earn ${XP_RULES.repeatCorrectAnswer} XP.`,
  },
  {
    icon: BookOpenCheck,
    label: "Completing a topic",
    value: `${XP_RULES.topicCompleted} XP`,
    detail: "Once per topic, when every question is answered.",
  },
  {
    icon: ClipboardList,
    label: "Completing an exam",
    value: `${XP_RULES.examCompleted} XP`,
    detail: "Once per exam, with at least one question answered.",
  },
  {
    icon: CalendarCheck2,
    label: "A study day",
    value: "1 graded answer",
    detail: "Unlocks the day for your streak and goals.",
  },
] as const;

function Section({
  id,
  title,
  icon: Icon,
  children,
}: {
  id: string;
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-24 space-y-4 border-t border-border pt-8 first:border-t-0 first:pt-0"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="size-4" />
        </span>

        <h2
          id={headingId}
          className="text-balance text-xl font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
      </div>

      <div className="space-y-4 text-sm leading-7 text-muted">{children}</div>
    </section>
  );
}

function RuleTable({
  columns,
  rows,
  caption,
}: {
  columns: readonly string[];
  rows: readonly (readonly React.ReactNode[])[];
  caption: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>

        <thead className="border-b border-border bg-background/70">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th
                    key={cellIndex}
                    scope="row"
                    className="px-4 py-3 align-top font-medium text-foreground"
                  >
                    {cell}
                  </th>
                ) : (
                  <td
                    key={cellIndex}
                    className="px-4 py-3 align-top leading-6 text-muted"
                  >
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CheckLine({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <CheckCircle2
        aria-hidden="true"
        className="mt-1 size-4 shrink-0 text-success"
      />
      <span>{children}</span>
    </li>
  );
}

function NoLine({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <X aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted" />
      <span>{children}</span>
    </li>
  );
}

export function RulesPageContent() {
  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start">
      {/* In-page navigation */}
      <nav
        aria-label="On this page"
        className="hidden lg:sticky lg:top-24 lg:block"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          On this page
        </p>

        <ul className="mt-3 border-l border-border">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="-ml-px block border-l-2 border-transparent py-1.5 pl-3 text-sm text-muted transition-colors hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <details className="rounded-xl border border-border bg-surface p-4 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-foreground">
          On this page
        </summary>

        <ul className="mt-3 grid gap-1 sm:grid-cols-2">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block rounded-md px-2 py-1.5 text-sm text-muted transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </details>

      <div className="min-w-0 space-y-10">
        {/* At a glance */}
        <section
          id="overview"
          aria-labelledby="overview-heading"
          className="scroll-mt-24 space-y-4"
        >
          <h2
            id="overview-heading"
            className="text-balance text-xl font-semibold tracking-tight text-foreground"
          >
            The short version
          </h2>

          <p className="text-pretty leading-7 text-muted">
            Every number on your dashboard is calculated from saved work on this
            device. Nothing is stored as a separate counter, so refreshing a
            page, reopening results, or repeating an action can never award the
            same completion twice.
          </p>

          <ul className="grid gap-3 sm:grid-cols-2" aria-label="Core rules">
            {GLANCE_RULES.map((rule) => {
              const Icon = rule.icon;

              return (
                <li
                  key={rule.label}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-muted">
                    <Icon aria-hidden="true" className="size-4 text-primary" />
                    {rule.label}
                  </div>

                  <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-foreground">
                    {rule.value}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-muted">
                    {rule.detail}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* XP */}
        <Section id="xp" title="Earning XP" icon={Zap}>
          <p>
            XP is awarded only for work the server has graded: checked practice
            answers and submitted quizzes or exams. First-time answers are worth
            more than repeats so redoing an easy question cannot inflate your
            progress.
          </p>

          <RuleTable
            caption="XP amounts for each graded action"
            columns={["Action", "XP", "How often"]}
            rows={[
              [
                "First correct answer",
                `+${XP_RULES.firstCorrectAnswer}`,
                "Once per question, ever",
              ],
              [
                "First incorrect answer",
                `+${XP_RULES.firstIncorrectAnswer}`,
                "Once per question, ever",
              ],
              [
                "Repeat correct answer",
                `+${XP_RULES.repeatCorrectAnswer}`,
                "Each later graded attempt at that question",
              ],
              [
                "Repeat incorrect answer",
                `+${XP_RULES.repeatIncorrectAnswer}`,
                "Each later graded attempt at that question",
              ],
              [
                "Complete a topic",
                `+${XP_RULES.topicCompleted}`,
                "Once per topic, ever",
              ],
              [
                "Complete an exam",
                `+${XP_RULES.examCompleted}`,
                "Once per exam, ever",
              ],
            ]}
          />

          <p className="rounded-xl border border-border bg-surface p-4 text-xs leading-6 text-muted">
            Daily goals, streaks, achievements and page visits never award XP.
            Total XP never goes down unless you clear your data in Settings.
          </p>
        </Section>

        {/* Topics */}
        <Section id="topics" title="Completing topics" icon={BookOpenCheck}>
          <p>
            A topic is completed when you submit its practice quiz with{" "}
            <strong className="font-semibold text-foreground">
              every question answered
            </strong>
            . Any score qualifies — practice gives instant feedback, so the
            completion rewards finishing the work, not a score threshold.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-sm font-semibold text-foreground">Counts</p>
              <ul className="mt-3 space-y-2 text-sm leading-6">
                <CheckLine>Submitting a practice quiz with all questions answered</CheckLine>
                <CheckLine>
                  {XP_RULES.topicCompleted} XP the first time that topic is
                  completed
                </CheckLine>
                <CheckLine>
                  Later qualifying repeats count toward that day&apos;s topic
                  goal and earn question XP
                </CheckLine>
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-sm font-semibold text-foreground">Does not count</p>
              <ul className="mt-3 space-y-2 text-sm leading-6">
                <NoLine>Reading the notes or opening the topic</NoLine>
                <NoLine>Selecting answers without checking or submitting</NoLine>
                <NoLine>
                  Submitting with any unanswered question — it stays in your
                  history but does not complete the topic
                </NoLine>
              </ul>
            </div>
          </div>

          <p className="text-xs leading-6 text-muted">
            Once a topic is completed it stays completed. Topics you finished
            before this rule was introduced keep their completion and XP.
          </p>
        </Section>

        {/* Exams */}
        <Section id="exams" title="Completing exams" icon={ClipboardList}>
          <p>
            An exam is completed when you submit it — manually or when the timer
            runs out — with{" "}
            <strong className="font-semibold text-foreground">
              at least one question answered
            </strong>
            .
          </p>

          <ul className="space-y-2 rounded-xl border border-border bg-surface p-4 text-sm leading-6">
            <CheckLine>
              {XP_RULES.examCompleted} XP the first time you complete each exam,
              plus question XP for every answered question
            </CheckLine>
            <CheckLine>
              Retaking an exam earns question XP only — never the {XP_RULES.examCompleted}{" "}
              XP completion reward again
            </CheckLine>
            <NoLine>
              A timer-expired exam with no answers is saved to your history but
              does not count as completed and earns no XP
            </NoLine>
            <NoLine>
              An exam that is in progress or abandoned never completes
            </NoLine>
          </ul>
        </Section>

        {/* Daily goals */}
        <Section id="daily-goals" title="Daily goals" icon={Target}>
          <p>
            Daily goals track how much you practise each local calendar day. The
            defaults are{" "}
            <strong className="font-semibold text-foreground">
              {DEFAULT_DAILY_GOAL_TARGETS.questions} questions and{" "}
              {DEFAULT_DAILY_GOAL_TARGETS.topics} topic
            </strong>
            , and you can adjust them within {DAILY_GOAL_LIMITS.questions.min}–
            {DAILY_GOAL_LIMITS.questions.max} questions and{" "}
            {DAILY_GOAL_LIMITS.topics.min}–{DAILY_GOAL_LIMITS.topics.max} topics.
          </p>

          <RuleTable
            caption="How each daily goal is counted"
            columns={["Goal", "What counts", "Notes"]}
            rows={[
              [
                "Questions answered",
                "Each different question graded today counts once.",
                "Checked practice answers and answers in submitted quizzes or exams both count. Answering the same question again in another attempt that day is not counted twice.",
              ],
              [
                "Topics completed",
                "Each different topic submitted today with every question answered.",
                "Repeating a topic you already completed on a new day counts toward that new day's goal.",
              ],
            ]}
          />

          <p>
            Days run from 00:00 to 23:59 on your device&apos;s clock, and work is
            credited to the day it was graded or submitted — not the day it was
            started. Goals reset at local midnight. Meeting both goals marks the
            day as met; there is no XP bonus.
          </p>
        </Section>

        {/* Streaks */}
        <Section id="streaks" title="Study days and streaks" icon={CalendarCheck2}>
          <p>
            A study day is any local calendar day with at least one{" "}
            <strong className="font-semibold text-foreground">
              graded answer
            </strong>
            : a checked practice answer, or an answer included in a submitted
            quiz or exam.
          </p>

          <ul className="space-y-2 rounded-xl border border-border bg-surface p-4 text-sm leading-6">
            <CheckLine>One or many activities on the same day count as one study day</CheckLine>
            <CheckLine>
              Your current streak counts consecutive study days ending today, or
              ending yesterday if you have not studied yet today, so it is safe
              until the day ends
            </CheckLine>
            <CheckLine>
              Missing a full day resets the current streak to 0; your best streak,
              XP and achievements are kept
            </CheckLine>
            <NoLine>
              Opening the app, reading notes, starting an attempt, selecting
              options without checking or submitting them, or submitting with no
              answers does not count
            </NoLine>
          </ul>
        </Section>

        {/* Achievements */}
        <Section id="achievements" title="Achievements" icon={Award}>
          <p>
            Achievements unlock automatically the first time their condition is
            met and stay earned. Each checked practice answer and each answer in
            a submitted quiz or exam counts as a graded answer, so repeated
            attempts count again for the question milestones. Re-checking the
            same question inside one attempt counts once.
          </p>

          <RuleTable
            caption="Achievement unlock conditions"
            columns={["Achievement", "Unlocks when", "Notes"]}
            rows={ACHIEVEMENT_DEFINITIONS.map((achievement) => [
              achievement.title,
              achievement.description,
              achievement.kind === "questions"
                ? "Counts every graded answer, including repeats in later attempts."
                : achievement.kind === "topics"
                  ? `Counts ${achievement.target} different ${
                      achievement.target === 1 ? "topic" : "topics"
                    } completed with every question answered.`
                  : achievement.kind === "streak"
                    ? `Best streak of ${achievement.target} consecutive study days.`
                    : "Every question answered and all of them correct on one practice quiz or exam.",
            ])}
          />

          <p className="text-xs leading-6 text-muted">
            Achievements do not award XP.
          </p>
        </Section>

        {/* Levels */}
        <Section id="levels" title="Levels" icon={TrendingUp}>
          <p>
            Level <strong className="font-semibold text-foreground">n</strong>{" "}
            begins at{" "}
            <span className="font-mono text-[0.8125rem] text-foreground">
              50 × n × (n − 1)
            </span>{" "}
            XP, so each level costs 100 XP more than the one before it. Early
            levels arrive quickly for a first win, and later levels reward
            steady work over time.
          </p>

          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <ol className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0">
              {LEVELS.map((entry) => (
                <li
                  key={entry.level}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:border-b sm:border-border sm:[&:nth-last-child(-n+2)]:border-b-0"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-xs font-semibold tabular-nums text-muted">
                      {entry.level}
                    </span>
                    <span className="truncate text-sm font-medium text-foreground">
                      {entry.title}
                    </span>
                  </span>

                  <span className="shrink-0 text-sm tabular-nums text-muted">
                    {entry.startsAt.toLocaleString("en-GB")} XP
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <p className="text-xs leading-6 text-muted">
            Level {LEVEL_TITLES.length} ({LEVEL_TITLES[LEVEL_TITLES.length - 1]})
            is the highest title; XP keeps counting beyond it. Your level is
            derived from total XP only.
          </p>
        </Section>

        {/* What does not count */}
        <Section id="not-counted" title="What does not count" icon={X}>
          <p>
            These actions never award XP, never complete a topic or exam, and
            never create a study day:
          </p>

          <ul className="grid gap-2 rounded-xl border border-border bg-surface p-4 text-sm leading-6 sm:grid-cols-2">
            <NoLine>Opening notes or a topic</NoLine>
            <NoLine>Opening the dashboard, results, or this page</NoLine>
            <NoLine>Starting an attempt without answering</NoLine>
            <NoLine>Selecting or marking options without checking them</NoLine>
            <NoLine>Abandoning an attempt in progress</NoLine>
            <NoLine>Submitting a quiz or exam with 0 answers</NoLine>
            <NoLine>Re-checking the same question in one attempt</NoLine>
            <NoLine>Revisiting a results page or refreshing any page</NoLine>
            <NoLine>Repeating a completed topic or exam for completion XP</NoLine>
            <NoLine>Meeting a daily goal or unlocking an achievement</NoLine>
          </ul>
        </Section>

        <div className="flex flex-wrap gap-3 border-t border-border pt-6">
          <Link href="/dashboard" className={buttonClasses("primary")}>
            Back to dashboard
          </Link>

          <Link href="/study" className={buttonClasses("secondary")}>
            Start studying
          </Link>
        </div>
      </div>
    </div>
  );
}
