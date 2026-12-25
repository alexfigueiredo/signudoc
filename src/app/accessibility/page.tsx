import type { Metadata } from "next";

import { LegalInlineText } from "@/components/layout/legal-inline-text";
import { PublicDocumentShell } from "@/components/layout/public-document-shell";
import { requireHostedMode } from "@/lib/hosted-pages";
import { buildLegalContactParts } from "@/lib/legal";
import { findPublicSupportAddress } from "@/lib/public-contact";

export const metadata: Metadata = {
  description:
    "Leia a declaração de acessibilidade do SignuDoc: recursos atuais, limitações conhecidas e como pedir ajuda.",
  title: "Declaração de acessibilidade | SignuDoc",
};

export default async function AccessibilityPage() {
  await requireHostedMode();

  const supportAddress = await findPublicSupportAddress();

  return (
    <PublicDocumentShell
      description="O SignuDoc tem o compromisso de melhorar a acessibilidade para pessoas com deficiência. Esta declaração descreve o que é suportado hoje, as limitações conhecidas do nosso produto em fase de lançamento e como pedir ajuda ou adaptações."
      lastUpdated="25 de março de 2026"
      title="Declaração de acessibilidade"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Compromisso
        </h2>
        <p>
          Queremos que o maior número possível de pessoas consiga usar o
          SignuDoc, inclusive quem depende de navegação por teclado, leitores de
          tela, zoom ou outras tecnologias assistivas. Seguimos boas práticas de
          acessibilidade e tratamos os comentários sobre o tema como prioridade
          do produto.
        </p>
        <p>
          O SignuDoc ainda está em fase de lançamento, e algumas partes da
          experiência são mais acessíveis do que outras. Esta declaração
          pretende ser franca sobre o estado atual do produto e a ajuda
          disponível agora.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          O que funciona melhor hoje
        </h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            A criação de conta, a entrada, o painel, as configurações e a
            maioria dos formulários que não usam canvas têm controles semânticos
            e foram pensados para navegação por teclado.
          </li>
          <li>
            A tela de assinatura usa campos e botões HTML que recebem foco pelo
            teclado, sobrepostos à visualização do PDF, e inclui um resumo
            lateral dos campos atribuídos.
          </li>
          <li>
            As mensagens de status, os botões e os rótulos de formulário foram
            projetados para oferecer textos claros às tecnologias assistivas.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Limitações conhecidas
        </h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            A visualização do PDF é desenhada em um canvas e, por isso, não é
            uma representação totalmente semântica do documento de origem para
            leitores de tela.
          </li>
          <li>
            A preparação do documento pelo remetente ainda depende muito de
            arrastar e soltar e de posicionar campos com o ponteiro, o que ainda
            não é totalmente acessível para pessoas cegas ou para algumas
            pessoas que usam só o teclado.
          </li>
          <li>
            Alguns PDFs enviados podem conter imagens digitalizadas, layouts
            complexos ou problemas de acessibilidade de terceiros que o SignuDoc
            não consegue corrigir por completo na exibição.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Outras formas de ajuda
        </h2>
        <p>
          <LegalInlineText
            parts={buildLegalContactParts(
              "accessibility_assistance",
              supportAddress,
            )}
          />{" "}
          Conte qual parte do processo você está tentando concluir, qual
          tecnologia assistiva usa, se quiser informar, e que tipo de adaptação
          ajudaria.
        </p>
        <p>
          Dependendo da situação, podemos oferecer ajuda manual, outro canal de
          comunicação ou outra forma de concluir o processo.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Padrões e trabalho em andamento
        </h2>
        <p>
          Usamos as WCAG 2.2, nível AA, como referência prática ao planejar
          melhorias, mas não afirmamos que todas as partes do SignuDoc estejam
          em plena conformidade hoje.
        </p>
        <p>
          Nosso foco de curto prazo inclui melhorar a acessibilidade da
          visualização de PDF em canvas, aprimorar o comportamento do foco em
          janelas modais, reduzir as interações que só funcionam com o ponteiro
          e continuar ampliando as alternativas por teclado.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          Comentários{" "}
        </h2>
        <p>
          <LegalInlineText
            parts={buildLegalContactParts(
              "accessibility_feedback",
              supportAddress,
            )}
          />
        </p>
      </section>
    </PublicDocumentShell>
  );
}
