"use client";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen items-center justify-center bg-app p-6 text-ink">
        <div className="max-w-md rounded-lg border border-line bg-surface p-8 text-center">
          <h1 className="text-2xl font-extrabold uppercase tracking-tight glitch-title">O DevJr 120 encontrou um problema</h1>
          <p role="alert" className="mt-2 text-ink-soft">
            Não foi possível carregar a aplicação. Tente novamente em instantes.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 min-h-12 rounded-md bg-accent px-6 font-semibold text-on-accent"
          >
            Tentar novamente
          </button>
        </div>
      </body>
    </html>
  );
}
