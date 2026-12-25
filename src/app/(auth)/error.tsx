"use client";

import { StatusPanel } from "@/components/shared/status-panel";

export default function AuthError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="w-full max-w-[520px]">
      <StatusPanel
        description="Ocorreu um erro inesperado nesta página. Tente de novo."
        footer={
          <button
            className="btn-quiet min-h-11 px-5"
            onClick={reset}
            type="button"
          >
            Tentar de novo
          </button>
        }
        title="Algo deu errado."
        tone="error"
      />
    </div>
  );
}
