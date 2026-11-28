interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      {message ? (
        <p className="rounded-md border-l-4 border-success bg-tag px-5 py-3 font-mono text-sm font-bold text-tag-ink shadow-xl shadow-ink/20">
          {message}
        </p>
      ) : null}
    </div>
  );
}
