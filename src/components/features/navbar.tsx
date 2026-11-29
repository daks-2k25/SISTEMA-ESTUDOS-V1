import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Flame, LogOut } from "lucide-react";
import { logoutAction } from "@/actions/auth-actions";
import { DailyMinimumBadge } from "@/components/features/daily-minimum-badge";
import { NavTabs } from "@/components/features/nav-tabs";
import { ThemeToggle } from "@/components/features/theme-toggle";
import { ProgressBar } from "@/components/ui/progress-bar";
import { APP_TIME_ZONE } from "@/lib/app-config";
import { flashcardRepository, studyActivityRepository, studyDayRepository } from "@/lib/repositories";
import { isAuthenticated } from "@/lib/session";
import { getNavbarSummary } from "@/use-cases/get-navbar-summary";

function NavbarFrame({ children }: { children: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        {children}
      </div>
    </header>
  );
}

function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-md text-xl font-black tracking-tight text-ink"
    >
      <Image src="/icon.svg" alt="" width={36} height={36} unoptimized />
      <span>
        DEVJR 120<span className="text-accent">.</span>
      </span>
    </Link>
  );
}

function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-ink-soft transition hover:bg-surface-2 hover:text-ink"
      >
        <LogOut aria-hidden className="size-4" />
        Sair
      </button>
    </form>
  );
}

export function NavbarFallback() {
  return (
    <NavbarFrame>
      <Logo />
      <p className="text-sm text-ink-faint">Carregando progresso...</p>
    </NavbarFrame>
  );
}

export async function Navbar() {
  await connection();
  if (!(await isAuthenticated())) return null;

  const summary = await getNavbarSummary(
    { studyDays: studyDayRepository, flashcards: flashcardRepository, studyActivities: studyActivityRepository },
    new Date(),
    APP_TIME_ZONE,
  );
  const { progress, streak, dailyMinimum, dueFlashcards } = summary;

  return (
    <NavbarFrame>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Logo />
        <div className="order-last flex min-w-0 basis-full flex-col gap-1.5 sm:order-none sm:max-w-md sm:flex-1 sm:basis-auto">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="whitespace-nowrap font-bold text-ink">
              {progress.completedDays} / {progress.totalDays}
            </span>
            <span className="whitespace-nowrap text-ink-soft">
              Aula {progress.completedLessons} / {progress.totalLessons}
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-warning"
                title="Dias seguidos em que você cumpriu o mínimo"
              >
                <Flame aria-hidden className="size-4" />
                {streak} {streak === 1 ? "dia" : "dias"}
              </span>
              <DailyMinimumBadge minimum={dailyMinimum} />
            </span>
          </div>
          <ProgressBar
            value={progress.percentage}
            label={"Progresso do curso: " + progress.percentage + "%"}
          />
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
      <NavTabs dueFlashcards={dueFlashcards} />
    </NavbarFrame>
  );
}
