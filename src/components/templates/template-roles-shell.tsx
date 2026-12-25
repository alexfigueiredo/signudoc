"use client";

import { useRef, useState, type ChangeEvent } from "react";

import { getSignerPalette } from "@/components/envelopes/signer-palette";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/layout/nav-items";
import { ShellButton } from "@/components/shared/form-shell";
import { PageHeader } from "@/components/shared/page-header";
import { StatusPanel } from "@/components/shared/status-panel";
import { StepIndicator } from "@/components/shared/step-indicator";
import {
  duplicateRoleNameMessage,
  MAX_TEMPLATE_ROLE_NAME_LENGTH,
} from "@/lib/schemas/template";
import { moveListedSigner, removeListedSigner } from "@/lib/signing-steps";
import type { TemplateRolesData } from "@/lib/template-editing";

// The second step of setting up a template from a PDF: who signs, by role
// ("Client", "Landlord") rather than by name, and in what order. The
// person in each role is named each time the template is used.

const templateSteps = ["Envio", "Signatários", "Posicionar campos"];
const genericSubmitError = "Algo deu errado. Tente novamente.";

type ShellRole = {
  /** The saved role's id; none for a role added here. */
  id?: string;
  kind: "approver" | "signer";
  localId: string;
  name: string;
  touched: boolean;
  /** Signs at the same time as the role above. */
  withPrevious: boolean;
};

type TemplateRolesShellProps = {
  initialState?: "error";
  maxSigners: number;
  part11Mode: boolean;
  template?: TemplateRolesData;
};

function buildInitialRoles(template: TemplateRolesData): ShellRole[] {
  return template.roles.map((role, index) => ({
    id: role.id,
    kind: role.kind ?? "signer",
    localId: role.id,
    name: role.name,
    touched: false,
    withPrevious:
      index > 0 &&
      role.step !== undefined &&
      role.step === template.roles[index - 1]?.step,
  }));
}

function computeSteps(roles: readonly ShellRole[], part11Mode: boolean) {
  const steps: number[] = [];

  for (const [index, role] of roles.entries()) {
    const previous = steps[index - 1];

    steps.push(
      previous === undefined
        ? 1
        : role.withPrevious && !part11Mode
          ? previous
          : previous + 1,
    );
  }

  return steps;
}

/** "Signatário 3" for a third role, or the next such name no role has. */
function nextRoleName(roles: readonly ShellRole[]): string {
  const taken = new Set(roles.map((role) => role.name.trim().toLowerCase()));
  let number = roles.length + 1;

  while (taken.has(`signatário ${String(number)}`)) {
    number += 1;
  }

  return `Signatário ${String(number)}`;
}

function describeNameError(
  role: ShellRole,
  roles: readonly ShellRole[],
): string | undefined {
  const name = role.name.trim();

  if (name.length === 0) {
    return "Dê um nome a este signatário, como Cliente.";
  }

  if (name.length > MAX_TEMPLATE_ROLE_NAME_LENGTH) {
    return `Use no máximo ${String(MAX_TEMPLATE_ROLE_NAME_LENGTH)} caracteres.`;
  }

  const sameName = roles.filter(
    (other) => other.name.trim().toLowerCase() === name.toLowerCase(),
  );

  return sameName.length > 1 ? duplicateRoleNameMessage : undefined;
}

export function TemplateRolesShell({
  initialState,
  maxSigners,
  part11Mode,
  template,
}: TemplateRolesShellProps) {
  const [roles, setRoles] = useState<ShellRole[]>(() =>
    template ? buildInitialRoles(template) : [],
  );
  const [showAllErrors, setShowAllErrors] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nextLocalIdRef = useRef(0);

  if (initialState === "error" || !template) {
    return (
      <div className="space-y-5">
        <PageHeader
          description="Etapa 2 de 3 - Adicionar signatários"
          title="Novo modelo"
        />
        <StepIndicator current={2} steps={templateSteps} />
        <StatusPanel
          action={{ href: "/templates", label: "Voltar aos modelos" }}
          description="Não foi possível carregar os signatários deste modelo. Tente novamente em instantes."
          title="Não foi possível carregar os signatários"
          tone="error"
        />
      </div>
    );
  }

  const templateId = template.id;
  // The revision this page was opened at, so a save from a page that has
  // fallen behind is refused (src/lib/template-editing.ts).
  const templateRevision = template.fieldsRevision;
  const steps = computeSteps(roles, part11Mode);
  const hasSharedStep = new Set(steps).size < steps.length;
  const errors = roles.map((role) => describeNameError(role, roles));
  const canAddRole = roles.length < maxSigners;
  const canContinue =
    !isSubmitting &&
    roles.length > 0 &&
    errors.every((error) => error === undefined);

  function update(localId: string, patch: Partial<ShellRole>) {
    setSubmissionError(null);
    setRoles((current) =>
      current.map((role) =>
        role.localId === localId ? { ...role, ...patch } : role,
      ),
    );
  }

  function handleAddRole() {
    if (!canAddRole || isSubmitting) {
      return;
    }

    nextLocalIdRef.current += 1;
    setSubmissionError(null);
    setRoles((current) => [
      ...current,
      {
        kind: "signer",
        localId: `new-${String(nextLocalIdRef.current)}`,
        name: nextRoleName(current),
        touched: false,
        withPrevious: false,
      },
    ]);
  }

  function handleRemoveRole(localId: string) {
    if (isSubmitting) {
      return;
    }

    setSubmissionError(null);
    setRoles((current) =>
      current.length === 1
        ? current
        : removeListedSigner(
            current,
            current.findIndex((role) => role.localId === localId),
          ),
    );
  }

  function handleMoveRole(localId: string, direction: "earlier" | "later") {
    if (isSubmitting) {
      return;
    }

    setSubmissionError(null);
    setRoles((current) =>
      moveListedSigner(
        current,
        current.findIndex((role) => role.localId === localId),
        direction,
      ),
    );
  }

  async function handleContinue() {
    setShowAllErrors(true);

    if (!canContinue) {
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const response = await fetch(`/api/templates/${templateId}/roles`, {
        body: JSON.stringify({
          expectedRevision: templateRevision,
          roles: roles.map((role, index) => ({
            id: role.id,
            // Part 11 mode has no approvers, as on an envelope.
            kind: part11Mode ? "signer" : role.kind,
            name: role.name.trim(),
            step: steps[index],
          })),
        }),
        headers: { "content-type": "application/json" },
        method: "PUT",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        redirectPath?: string;
      } | null;

      if (!response.ok) {
        setSubmissionError(payload?.error ?? genericSubmitError);
        setIsSubmitting(false);
        return;
      }

      // A full load, so the field editor reads the roles just saved.
      window.location.assign(
        payload?.redirectPath ?? `/templates/${templateId}/prepare`,
      );
    } catch {
      setSubmissionError(genericSubmitError);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        description="Etapa 2 de 3 - Adicionar signatários"
        title={`Novo modelo: ${template.name}`}
      />

      <StepIndicator current={2} steps={templateSteps} />

      <section
        className="panel p-5 sm:p-8"
        data-animate="enter"
        data-animate-delay="2"
      >
        <div className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-(--fg)">
              Quem assina, nesta ordem
            </h2>
            <p className="text-sm leading-6 text-(--secondary)">
              Dê um nome a cada posição na ordem de assinatura, como Cliente ou
              Locador. Você informa quem é cada vez que usar o modelo.{" "}
              {part11Mode
                ? "No modo Part 11, cada signatário assina depois do anterior."
                : "Quem assina ao mesmo tempo é convidado junto."}
            </p>
          </div>

          {submissionError ? (
            <div className="notice notice-danger" role="alert">
              <p>{submissionError}</p>
            </div>
          ) : null}

          <ol className="space-y-3">
            {roles.map((role, index) => {
              const order = index + 1;
              const palette = getSignerPalette(index);
              const error =
                showAllErrors || role.touched ? errors[index] : undefined;
              const isApprover = role.kind === "approver" && !part11Mode;

              return (
                <li className="well p-4 sm:p-5" key={role.localId}>
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1.5">
                        <span
                          className="pill"
                          style={{
                            backgroundColor: palette.tint,
                            color: palette.color,
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full"
                            style={{ backgroundColor: palette.color }}
                          />
                          Signatário {order}
                          {isApprover ? " · Aprovador" : ""}
                          {hasSharedStep
                            ? ` · Etapa ${String(steps[index])}`
                            : ""}
                        </span>
                        {!part11Mode ? (
                          <label className="flex items-center gap-2 text-[0.8125rem] font-semibold text-(--secondary)">
                            <select
                              aria-label={`Papel do signatário ${order}`}
                              className="field-input min-h-9 py-1"
                              disabled={isSubmitting}
                              onChange={(
                                event: ChangeEvent<HTMLSelectElement>,
                              ) =>
                                update(role.localId, {
                                  kind:
                                    event.target.value === "approver"
                                      ? "approver"
                                      : "signer",
                                })
                              }
                              value={role.kind}
                            >
                              <option value="signer">Assina o documento</option>
                              <option value="approver">
                                Aprova ou rejeita (sem campos)
                              </option>
                            </select>
                          </label>
                        ) : null}
                        {index > 0 && !part11Mode ? (
                          <label className="flex items-center gap-2 text-[0.8125rem] font-semibold text-(--secondary)">
                            <input
                              checked={role.withPrevious}
                              className="size-4 shrink-0 cursor-pointer accent-(--accent)"
                              disabled={isSubmitting}
                              onChange={(
                                event: ChangeEvent<HTMLInputElement>,
                              ) =>
                                update(role.localId, {
                                  withPrevious: event.target.checked,
                                })
                              }
                              type="checkbox"
                            />
                            Assinar junto com o signatário {order - 1}
                          </label>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          aria-label={`Mover signatário ${order} para antes`}
                          className="btn-quiet"
                          disabled={isSubmitting || index === 0}
                          onClick={() =>
                            handleMoveRole(role.localId, "earlier")
                          }
                          type="button"
                        >
                          <ChevronLeftIcon
                            aria-hidden="true"
                            className="-ml-1 size-4"
                          />
                          Antes
                        </button>
                        <button
                          aria-label={`Mover signatário ${order} para depois`}
                          className="btn-quiet"
                          disabled={isSubmitting || index === roles.length - 1}
                          onClick={() => handleMoveRole(role.localId, "later")}
                          type="button"
                        >
                          Depois
                          <ChevronRightIcon
                            aria-hidden="true"
                            className="-mr-1 size-4"
                          />
                        </button>
                        <button
                          aria-label={`Remover signatário ${order}`}
                          className="btn-quiet btn-quiet-danger"
                          disabled={isSubmitting || roles.length === 1}
                          onClick={() => handleRemoveRole(role.localId)}
                          type="button"
                        >
                          Remover
                        </button>
                      </div>
                    </div>

                    <label className="grid auto-rows-min gap-1.5 md:max-w-md">
                      <span className="text-[0.8125rem] font-semibold text-(--secondary)">
                        Papel
                      </span>
                      <input
                        aria-invalid={error ? true : undefined}
                        aria-label={`Nome do papel do signatário ${order}`}
                        className="field-input"
                        disabled={isSubmitting}
                        maxLength={MAX_TEMPLATE_ROLE_NAME_LENGTH}
                        onBlur={() => update(role.localId, { touched: true })}
                        onChange={(event: ChangeEvent<HTMLInputElement>) =>
                          update(role.localId, { name: event.target.value })
                        }
                        placeholder="ex.: Cliente"
                        type="text"
                        value={role.name}
                      />
                      {error ? (
                        <span
                          className="text-xs font-semibold text-(--danger)"
                          role="alert"
                        >
                          {error}
                        </span>
                      ) : isApprover ? (
                        <span className="text-xs text-(--tertiary)">
                          Aprova ou rejeita, sem campos. Os campos deste
                          signatário são removidos.
                        </span>
                      ) : null}
                    </label>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-3">
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-[0.875rem] bg-(--accent-soft) px-4.5 text-sm font-bold text-(--accent-ink) transition hover:bg-(--accent-soft-hover) disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!canAddRole || isSubmitting}
              onClick={handleAddRole}
              type="button"
            >
              + Adicionar signatário
            </button>
            {!canAddRole ? (
              <p className="text-[0.8125rem] font-semibold text-(--tertiary)">
                Limite atingido
              </p>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            {/* The template is already saved and listed, so Back goes to
                the list, where it can be finished later or deleted. */}
            <ShellButton href="/templates" variant="secondary">
              ← Voltar
            </ShellButton>
            <ShellButton
              disabled={isSubmitting}
              loading={isSubmitting}
              onClick={() => void handleContinue()}
            >
              Avançar →
            </ShellButton>
          </div>
        </div>
      </section>
    </div>
  );
}
