import type { StudyDayKind } from "@/domain/study-day-kind";
import { startOfCalendarDay } from "@/services/dates";
import {
  EVALUATION_PASSING_SCORE,
  QUIZ_TARGET,
  averageScore,
  scoreStatus,
  type ScoreStatus,
} from "@/services/quiz";

export type CalendarTileState = "completed" | "today" | "overdue" | "future";

export interface CalendarDayInput {
  dayNumber: number;
  scheduledDate: Date;
  isCompleted: boolean;
  moduleTitle: string;
}

export interface CalendarTile {
  dayNumber: number;
  state: CalendarTileState;
}

export interface CalendarCell {
  dateIso: string;
  dayOfMonth: number;
  shortDate: string;
  isToday: boolean;
  state: CalendarTileState | null;
  tiles: CalendarTile[];
}

export interface CalendarMonth {
  key: string;
  label: string;
  leadingBlanks: number;
  cells: CalendarCell[];
}

export interface ModuleDayInput {
  dayNumber: number;
  isCompleted: boolean;
  moduleTitle: string;
  kind: StudyDayKind;
  quizScore: number | null;
}

export interface ModuleScore {
  score: number | null;
  status: ScoreStatus;
}

export interface ModuleProgress {
  moduleTitle: string;
  completed: number;
  total: number;
  percentage: number;
  quiz: ModuleScore;
  evaluation: ModuleScore | null;
}

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function toDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function toShortDate(date: Date): string {
  const iso = toDateIso(date);
  return iso.slice(8, 10) + "/" + iso.slice(5, 7);
}

function resolveState(
  day: CalendarDayInput,
  today: Date,
): CalendarTileState {
  if (day.isCompleted) return "completed";
  const time = day.scheduledDate.getTime();
  if (time === today.getTime()) return "today";
  return time < today.getTime() ? "overdue" : "future";
}

const STATE_PRIORITY: CalendarTileState[] = ["today", "overdue", "future", "completed"];

function combineStates(tiles: CalendarTile[]): CalendarTileState | null {
  if (tiles.length === 0) return null;
  return STATE_PRIORITY.find((state) => tiles.some((tile) => tile.state === state)) ?? null;
}

function groupByDate(days: CalendarDayInput[], today: Date): Map<string, CalendarTile[]> {
  const ordered = [...days].sort((first, second) => first.dayNumber - second.dayNumber);
  const groups = new Map<string, CalendarTile[]>();
  for (const day of ordered) {
    const iso = toDateIso(day.scheduledDate);
    const tile = { dayNumber: day.dayNumber, state: resolveState(day, today) };
    groups.set(iso, [...(groups.get(iso) ?? []), tile]);
  }
  return groups;
}

function buildCell(date: Date, tilesByDate: Map<string, CalendarTile[]>, today: Date): CalendarCell {
  const dateIso = toDateIso(date);
  const tiles = tilesByDate.get(dateIso) ?? [];
  return {
    dateIso,
    dayOfMonth: date.getUTCDate(),
    shortDate: toShortDate(date),
    isToday: date.getTime() === today.getTime(),
    state: combineStates(tiles),
    tiles,
  };
}

function buildMonth(key: string, tilesByDate: Map<string, CalendarTile[]>, today: Date): CalendarMonth {
  const [year, month] = key.split("-").map(Number);
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = Array.from({ length: daysInMonth }, (_, index) =>
    buildCell(new Date(Date.UTC(year, month - 1, index + 1)), tilesByDate, today),
  );

  return {
    key,
    label: MONTH_LABEL_FORMATTER.format(firstDay),
    leadingBlanks: firstDay.getUTCDay(),
    cells,
  };
}

export function buildCalendarMonths(
  days: CalendarDayInput[],
  now: Date,
  timeZone: string,
): CalendarMonth[] {
  const today = startOfCalendarDay(now, timeZone);
  const tilesByDate = groupByDate(days, today);
  const monthKeys = [...new Set([...tilesByDate.keys()].map((iso) => iso.slice(0, 7)))].sort();
  return monthKeys.map((key) => buildMonth(key, tilesByDate, today));
}

function groupByModule(days: ModuleDayInput[]): Map<string, ModuleDayInput[]> {
  const ordered = [...days].sort((first, second) => first.dayNumber - second.dayNumber);
  const groups = new Map<string, ModuleDayInput[]>();
  for (const day of ordered) {
    groups.set(day.moduleTitle, [...(groups.get(day.moduleTitle) ?? []), day]);
  }
  return groups;
}

function summarizeEvaluation(days: ModuleDayInput[]): ModuleScore | null {
  const evaluations = days.filter((day) => day.kind === "AVALIACAO");
  if (evaluations.length === 0) return null;
  const score = averageScore(evaluations.map((day) => day.quizScore));
  return { score, status: scoreStatus(score, EVALUATION_PASSING_SCORE) };
}

function toModuleProgress(moduleTitle: string, days: ModuleDayInput[]): ModuleProgress {
  const completed = days.filter((day) => day.isCompleted).length;
  const quizAverage = averageScore(
    days.filter((day) => day.kind !== "AVALIACAO").map((day) => day.quizScore),
  );

  return {
    moduleTitle,
    completed,
    total: days.length,
    percentage: Math.round((completed / days.length) * 100),
    quiz: { score: quizAverage, status: scoreStatus(quizAverage, QUIZ_TARGET) },
    evaluation: summarizeEvaluation(days),
  };
}

export function calculateModuleProgress(days: ModuleDayInput[]): ModuleProgress[] {
  return [...groupByModule(days).entries()].map(([moduleTitle, moduleDays]) =>
    toModuleProgress(moduleTitle, moduleDays),
  );
}
