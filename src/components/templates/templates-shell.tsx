"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { DocumentThumbnail } from "@/components/shared/document-thumbnail";
import { ShellButton } from "@/components/shared/form-shell";
import { PageHeader } from "@/components/shared/page-header";
import { StatusPanel } from "@/components/shared/status-panel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { TemplateListItem } from "@/lib/templates";

type TemplatesShellProps = {
  /** Whether the viewer is on a team, so sharing reaches someone. */
  canShare?: boolean;
  initialState?: "error";
  /** Administrators may delete a template someone else shared. */
  isAdmin?: boolean;
  templates?: readonly TemplateListItem[];
};

function describeOwner(owner: NonNullable<TemplateListItem["owner"]>): string {
  const name = owner.name?.trim();

  return name ? `${name} (${owner.email})` : owner.email;
}

const pageDescription =
  "Documentos que você envia com frequência, já com campos e ordem de assinatura.";

export function TemplatesShell({
  canShare = false,
  initialState,
  isAdmin = false,
  templates = [],
}: TemplatesShellProps) {
  const router = useRouter();
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [shareError, setShareError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const ownTemplates = templates.filter((template) => !template.owner);
  const teamTemplates = templates.filter((template) => template.owner);

  async function handleToggleSharing(template: TemplateListItem) {
    if (sharingId) {
      return;
    }

    setShareError(null);
    setSharingId(template.id);

    try {
      const response = await fetch(`/api/templates/${template.id}`, {
        body: JSON.stringify({ sharedWithTeams: !template.sharedWithTeams }),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;

        setShareError({
          id: template.id,
          message:
            payload?.error ??
            "Não foi possível alterar o compartilhamento deste modelo.",
        });
        return;
      }

      router.refresh();
    } catch {
      setShareError({
        id: template.id,
        message: "Não foi possível alterar o compartilhamento deste modelo.",
      });
    } finally {
      setSharingId(null);
    }
  }

  function renderTemplate(template: TemplateListItem) {
    const isOwn = !template.owner;

    return (
      <li
        className="well flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        key={template.id}
      >
        <div className="min-w-0 space-y-2">
          <h3 className="truncate text-[1.0625rem] font-extrabold text-(--fg)">
            {template.name}
          </h3>
          <p className="text-sm leading-6 text-(--secondary)">
            {template.pageCountLabel} · {template.fieldCountLabel} · Salvo em{" "}
            {template.createdAtLabel}
            {template.owner ? ` por ${describeOwner(template.owner)}` : null}
          </p>
          {isOwn && template.sharedWithTeams ? (
            <p>
              <span className="pill pill-accent">
                Compartilhado com suas equipes
              </span>
            </p>
          ) : null}
          <ul
            aria-label={`Signatários em ${template.name}`}
            className="flex flex-wrap gap-2"
          >
            {template.roleNames.map((roleName, index) => (
              <li
                className="pill pill-neutral"
                key={`${String(index)}-${roleName}`}
              >
                {index + 1}. {roleName}
              </li>
            ))}
          </ul>
          {template.notReady ? (
            <p className="flex flex-wrap items-center gap-2 text-sm leading-6 text-(--secondary)">
              <span className="pill pill-warning">Incompleto</span>
              {template.notReady}
            </p>
          ) : null}
          {shareError?.id === template.id ? (
            <p className="text-sm text-(--danger)" role="alert">
              {shareError.message}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isOwn || isAdmin ? (
            <button
              aria-label={`Excluir o modelo ${template.name}`}
              className="btn-quiet btn-quiet-danger min-h-11 px-4"
              onClick={() => {
                setDeleteError(null);
                setPendingDelete(template);
              }}
              type="button"
            >
              Excluir
            </button>
          ) : null}
          {isOwn && (canShare || template.sharedWithTeams) ? (
            <button
              aria-label={
                template.sharedWithTeams
                  ? `Parar de compartilhar o modelo ${template.name}`
                  : `Compartilhar o modelo ${template.name} com suas equipes`
              }
              className="btn-quiet min-h-11 px-4"
              disabled={sharingId !== null}
              onClick={() => void handleToggleSharing(template)}
              type="button"
            >
              {sharingId === template.id
                ? "Salvando..."
                : template.sharedWithTeams
                  ? "Parar de compartilhar"
                  : "Compartilhar com equipes"}
            </button>
          ) : null}
          {template.setUpHref ? (
            // Not ready to send, so the way on is to finish it.
            <ShellButton className="min-h-11" href={template.setUpHref}>
              Concluir configuração
            </ShellButton>
          ) : template.notReady ? null : (
            <>
              <ShellButton
                className="min-h-11"
                href={`/templates/${template.id}/send-many`}
                variant="secondary"
              >
                Envio em massa
              </ShellButton>
              <ShellButton
                className="min-h-11"
                href={`/templates/${template.id}/use`}
              >
                Usar modelo
              </ShellButton>
            </>
          )}
        </div>
      </li>
    );
  }
  const [pendingDelete, setPendingDelete] = useState<TemplateListItem | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    if (!pendingDelete || isDeleting) {
      return;
    }

    setDeleteError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/templates/${pendingDelete.id}`, {
        method: "DELETE",
      });

      // Already gone is as good as deleted.
      if (!response.ok && response.status !== 404) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;

        setDeleteError(
          payload?.error ?? "Não foi possível excluir este modelo.",
        );
        return;
      }

      setPendingDelete(null);
      router.refresh();
    } catch {
      setDeleteError("Não foi possível excluir este modelo.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (initialState === "error") {
    return (
      <div className="space-y-5">
        <PageHeader description={pageDescription} title="Modelos" />
        <StatusPanel
          action={{ href: "/templates", label: "Tentar de novo" }}
          description="Não foi possível carregar seus modelos. Tente novamente em instantes."
          title="Não foi possível carregar os modelos"
          tone="error"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        action={
          <ShellButton className="min-h-11" href="/templates/new">
            Novo modelo
          </ShellButton>
        }
        description={pageDescription}
        title="Modelos"
      />

      {templates.length === 0 ? (
        <section
          className="panel px-6 py-14 sm:py-16"
          data-animate="enter"
          data-animate-delay="1"
        >
          <div className="mx-auto flex max-w-lg flex-col items-center gap-5 text-center">
            <span className="flex h-28 items-center justify-center">
              <DocumentThumbnail title="" />
            </span>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-(--fg)">
                Nenhum modelo ainda
              </h2>
              <p className="text-[0.9375rem] leading-6 text-(--secondary)">
                Envie um PDF e posicione os campos uma vez, ou abra um documento
                preparado ou enviado e escolha Salvar como modelo. Depois, é só
                informar quem assina.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <ShellButton href="/templates/new">Novo modelo</ShellButton>
              <ShellButton href="/dashboard" variant="secondary">
                Ir para documentos
              </ShellButton>
            </div>
          </div>
        </section>
      ) : (
        <section
          className="panel p-5 sm:p-7"
          data-animate="enter"
          data-animate-delay="1"
        >
          {teamTemplates.length > 0 ? (
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-lg font-extrabold text-(--fg)">
                  Meus modelos
                </h2>
                {ownTemplates.length > 0 ? (
                  <ul className="space-y-3">
                    {ownTemplates.map(renderTemplate)}
                  </ul>
                ) : (
                  <p className="text-sm leading-6 text-(--secondary)">
                    Você ainda não salvou nenhum modelo.
                  </p>
                )}
              </div>
              <div className="space-y-3">
                <h2 className="text-lg font-extrabold text-(--fg)">
                  Das minhas equipes
                </h2>
                <ul className="space-y-3">
                  {teamTemplates.map(renderTemplate)}
                </ul>
              </div>
            </div>
          ) : (
            <ul className="space-y-3">{ownTemplates.map(renderTemplate)}</ul>
          )}
        </section>
      )}

      {pendingDelete ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !isDeleting) {
              setPendingDelete(null);
            }
          }}
        >
          <DialogContent className="max-w-md sm:p-8" showCloseButton={false}>
            <div className="space-y-4">
              <DialogHeader className="space-y-3">
                <DialogTitle>Excluir este modelo?</DialogTitle>
                <DialogDescription asChild>
                  <div className="space-y-2 text-sm leading-6 text-(--secondary)">
                    <p>
                      &ldquo;{pendingDelete.name}&rdquo; será excluído
                      definitivamente.
                    </p>
                    <p>Os documentos já criados com ele não são afetados.</p>
                    {pendingDelete.owner ? (
                      <p>
                        {describeOwner(pendingDelete.owner)} salvou e
                        compartilhou este modelo com as equipes. Ele deixará de
                        existir para todos.
                      </p>
                    ) : pendingDelete.sharedWithTeams ? (
                      <p>Seus colegas de equipe não poderão mais usá-lo.</p>
                    ) : null}
                  </div>
                </DialogDescription>
              </DialogHeader>

              {deleteError ? (
                <div className="notice notice-danger" role="alert">
                  <p>{deleteError}</p>
                </div>
              ) : null}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <ShellButton
                  disabled={isDeleting}
                  onClick={() => setPendingDelete(null)}
                  variant="secondary"
                >
                  Cancelar
                </ShellButton>
                <ShellButton
                  loading={isDeleting}
                  onClick={handleConfirmDelete}
                  variant="danger"
                >
                  {isDeleting ? "Excluindo..." : "Excluir modelo"}
                </ShellButton>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
