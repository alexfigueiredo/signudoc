import type { Metadata } from "next";

import { LegalInlineText } from "@/components/layout/legal-inline-text";
import { PublicDocumentShell } from "@/components/layout/public-document-shell";
import { requireHostedMode } from "@/lib/hosted-pages";
import { buildLegalContactParts } from "@/lib/legal";
import { findPublicSupportAddress } from "@/lib/public-contact";

export const metadata: Metadata = {
  description:
    "Consulte os termos que regem o uso do serviço público de assinatura eletrônica do SignuDoc.",
  title: "Termos de serviço | SignuDoc",
};

export default async function TermsPage() {
  await requireHostedMode();

  const supportAddress = await findPublicSupportAddress();

  return (
    <PublicDocumentShell
      description="Estes Termos de serviço regem seu acesso ao SignuDoc e o uso dele. Foram escritos para um produto de assinatura eletrônica dos Estados Unidos em fase de lançamento, destinado a acordos comerciais comuns e processos comerciais."
      lastUpdated="21 de março de 2026"
      title="Termos de serviço"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          1. Visão geral
        </h2>
        <p>
          Ao criar uma conta, enviar um arquivo, enviar um documento para
          assinatura ou assinar pelo SignuDoc, você concorda com estes Termos.
          Se você usa o SignuDoc em nome de uma empresa ou de outra organização,
          declara que tem autorização para vincular essa organização a estes
          Termos.
        </p>
        <p>
          O SignuDoc fornece software para preparar, enviar, assinar e armazenar
          registros eletrônicos. O SignuDoc não é um escritório de advocacia,
          não é seu advogado, não presta orientação jurídica e não determina se
          um documento específico é juridicamente adequado para assinatura
          eletrônica em qualquer jurisdição.
        </p>
        <p>
          Atualmente, o SignuDoc é oferecido para uso por empresas e
          organizações sediadas nos Estados Unidos.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          2. Elegibilidade e autoridade
        </h2>
        <p>
          Você só pode usar o SignuDoc se puder celebrar um contrato vinculante
          segundo a lei aplicável e apenas para fins comerciais ou
          organizacionais lícitos. Você é responsável por garantir que cada
          remetente, signatário e destinatário tenha poderes para agir em nome
          da parte que representa.
        </p>
        <p>
          Você também é responsável por determinar se a sua transação exige
          testemunhas, reconhecimento em cartório, entrega em papel, regras
          especiais de guarda ou uma forma de assinatura que o SignuDoc não
          oferece.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          3. Uso permitido e documentos excluídos
        </h2>
        <p>
          O SignuDoc se destina a acordos comerciais comuns e registros
          comerciais equivalentes, como acordos de confidencialidade (NDAs),
          declarações de escopo de trabalho, contratos com fornecedores,
          contratos de prestação de serviços, aprovações de compras e documentos
          comerciais semelhantes.
        </p>
        <p>
          Você não pode usar o SignuDoc para documentos ou notificações
          excluídos do escopo permitido do SignuDoc, incluindo:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>testamentos, codicilos e trusts testamentários;</li>
          <li>adoção, divórcio ou outras questões de direito de família;</li>
          <li>
            ordens judiciais, notificações judiciais, petições ou outros
            documentos oficiais de processos;
          </li>
          <li>
            avisos de cancelamento ou encerramento de serviços essenciais,
            incluindo água, aquecimento ou energia;
          </li>
          <li>
            notificações de inadimplência, vencimento antecipado, retomada,
            execução de hipoteca, despejo ou direito de sanar a inadimplência
            que envolvam a residência principal;
          </li>
          <li>
            cancelamento ou encerramento de benefícios de seguro de saúde ou de
            seguro de vida;
          </li>
          <li>
            avisos de recall de produtos ou de falhas relevantes de produtos que
            possam pôr em risco a saúde ou a segurança;
          </li>
          <li>
            documentos que precisam acompanhar o transporte ou o manuseio de
            materiais perigosos, pesticidas ou outros materiais tóxicos ou
            perigosos; e
          </li>
          <li>
            avisos ao consumidor exigidos por lei ou outros processos que exijam
            um procedimento separado de consentimento do consumidor segundo a
            E-SIGN antes que o registro possa ser entregue eletronicamente.
          </li>
        </ul>
        <p>
          Se um documento se enquadrar em uma categoria regulada, sensível à
          segurança, de avisos ao consumidor, de planejamento sucessório,
          judicial ou de direito de família, não use o SignuDoc para esse
          processo. Ao enviar um documento, você confirma que ele é um acordo
          comercial comum dentro do uso permitido do SignuDoc.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          4. Responsabilidades do remetente
        </h2>
        <p>
          Os remetentes são responsáveis pelo conteúdo que enviam, pela ordem de
          assinatura que configuram, pelos campos que posicionam, pelos
          destinatários que convidam e pela suficiência jurídica do processo
          resultante. Você precisa ter os direitos e as permissões necessários
          para enviar o documento e pedir assinaturas a cada destinatário.
        </p>
        <p>
          Você é responsável por manter corretos os dados de contato dos
          signatários, por não enviar documentos enganosos e por garantir que os
          avisos, as informações obrigatórias ou os procedimentos presenciais
          exigidos sejam tratados fora do SignuDoc quando necessário.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          5. Assinaturas e registros eletrônicos
        </h2>
        <p>
          Para documentos dentro do escopo permitido, o SignuDoc foi projetado
          para oferecer assinaturas e registros eletrônicos comuns usados nos
          Estados Unidos segundo leis como a Electronic Signatures in Global and
          National Commerce Act (E-SIGN) e leis estaduais de transações
          eletrônicas como a UETA, quando aplicáveis.
        </p>
        <p>
          O SignuDoc não fornece assinaturas eletrônicas qualificadas segundo o
          eIDAS e não promete que um processo do SignuDoc atenderá a qualquer
          regime nacional específico de serviços de confiança, certificados,
          comprovação de identidade ou atos notariais fora do contexto comum de
          assinatura eletrônica dos Estados Unidos.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          6. Segurança da conta e uso aceitável
        </h2>
        <p>
          Você é responsável por proteger suas credenciais, restringir o acesso
          à sua conta e avisar o SignuDoc prontamente se suspeitar de uso não
          autorizado. Você não pode usar o SignuDoc para violar a lei, infringir
          direitos, transmitir malware, assediar destinatários, extrair dados em
          massa, interferir na operação do serviço ou tentar burlar controles de
          acesso ou limites de uso.
        </p>
        <p>
          Você não pode usar o SignuDoc para se passar por outra pessoa, coletar
          assinaturas por meio de engano ou enviar spam ou mensagens em massa
          que não estejam relacionadas a um processo de assinatura real.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          7. Alterações do serviço, disponibilidade e registros
        </h2>
        <p>
          O SignuDoc pode alterar, melhorar, suspender ou descontinuar recursos
          a qualquer momento. Podemos criar limites de tamanho de documento,
          número de signatários, armazenamento ou retenção conforme o serviço
          evolui. Também podemos remover conteúdo ou suspender contas que
          pareçam violar estes Termos ou criar risco jurídico, operacional ou de
          segurança.
        </p>
        <p>
          Você deve baixar e guardar suas próprias cópias dos documentos
          concluídos importantes. O armazenamento de documentos hospedado pelo
          SignuDoc é um recurso de conveniência e está sujeito às práticas de
          retenção e exclusão descritas na Política de privacidade.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          8. Propriedade intelectual e seu conteúdo
        </h2>
        <p>
          Na relação entre você e o SignuDoc, você mantém a propriedade dos
          documentos e dados que envia, observados os direitos necessários para
          que o SignuDoc e seus prestadores de serviços hospedem, processem,
          transmitam, exibam, protejam e armazenem esse conteúdo para operar o
          serviço.
        </p>
        <p>
          O SignuDoc e sua marca, seu software, sua interface e os materiais
          relacionados são protegidos pelas leis de propriedade intelectual
          aplicáveis. Exceto quando expressamente permitido por lei, você não
          pode copiar, revender, fazer engenharia reversa nem criar obras
          derivadas do serviço.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          9. Suspensão, rescisão e encerramento da conta
        </h2>
        <p>
          Você pode parar de usar o serviço a qualquer momento. O SignuDoc pode
          suspender ou encerrar o acesso se acreditarmos, de forma razoável, que
          você violou estes Termos, usou o serviço fora do escopo permitido ou
          criou risco de segurança, de fraude ou jurídico.
        </p>
        <p>
          <LegalInlineText
            parts={buildLegalContactParts("terms_closure", supportAddress)}
          />{" "}
          Antes de encerrar sua conta, baixe os documentos que quiser guardar.
          Após o encerramento, o SignuDoc pode oferecer um período limitado para
          exportação e, depois, excluir os arquivos armazenados e os registros
          relacionados, exceto informações limitadas mantidas para segurança,
          prevenção de fraudes, cumprimento da lei ou resolução de disputas.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          10. Isenção de garantias
        </h2>
        <p>
          O SignuDoc é fornecido &quot;no estado em que se encontra&quot; e
          &quot;conforme a disponibilidade&quot;, na máxima extensão permitida
          por lei. O SignuDoc se isenta de todas as garantias, expressas,
          implícitas, legais ou de outra natureza, incluindo garantias
          implícitas de comercialização, adequação a uma finalidade específica,
          titularidade, não violação, exatidão, disponibilidade ininterrupta e
          suficiência jurídica para qualquer transação específica.
        </p>
        <p>
          O SignuDoc não garante que um processo específico será válido em
          juízo, aceito por um órgão regulador ou adequado para um tipo de
          documento regulado ou excluído. Você deve buscar orientação jurídica
          em caso de dúvidas sobre a exigibilidade de documentos, a retenção, os
          avisos ao consumidor, os atos notariais ou os requisitos específicos
          de cada jurisdição.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          11. Limitação de responsabilidade
        </h2>
        <p>
          Na máxima extensão permitida por lei, o SignuDoc e suas afiliadas,
          prestadores de serviços, licenciadores e pessoal não serão
          responsáveis por danos indiretos, incidentais, especiais,
          consequenciais, exemplares ou punitivos, nem por perda de lucros,
          receita, reputação comercial, dados ou uso, decorrentes do serviço ou
          destes Termos ou relacionados a eles.
        </p>
        <p>
          Na máxima extensão permitida por lei, a responsabilidade total do
          SignuDoc por todas as reivindicações decorrentes do serviço ou destes
          Termos, ou relacionadas a eles, não excederá o maior destes valores: o
          que você pagou ao SignuDoc pelo serviço nos 12 meses anteriores ao
          evento que deu origem à reivindicação ou cem dólares americanos (US$
          100).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          12. Indenização
        </h2>
        <p>
          Você defenderá, indenizará e isentará de responsabilidade o SignuDoc e
          suas afiliadas, prestadores de serviços, licenciadores e pessoal em
          relação a reivindicações, perdas, danos, responsabilidades, custos e
          despesas (incluindo honorários advocatícios razoáveis) decorrentes dos
          seus documentos, do seu uso do serviço, do seu descumprimento destes
          Termos ou da sua violação da lei ou dos direitos de outra pessoa, ou
          relacionados a eles.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          13. Lei aplicável e alterações
        </h2>
        <p>
          Exceto quando a lei aplicável exigir o contrário, estes Termos são
          regidos pela lei federal aplicável dos Estados Unidos e pela lei do
          estado em que o operador do SignuDoc está constituído, sem considerar
          as regras de conflito de leis. Você e o SignuDoc concordam com o foro
          exclusivo dos tribunais estaduais ou federais que atendem esse local
          para as disputas que possam ser levadas a juízo.
        </p>
        <p>
          O SignuDoc pode atualizar estes Termos periodicamente, publicando uma
          versão revisada nesta página. Os Termos atualizados passam a valer
          quando publicados, a menos que uma data de vigência posterior seja
          informada.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          14. Contato
        </h2>
        <p>
          <LegalInlineText
            parts={buildLegalContactParts("terms_contact", supportAddress)}
          />
        </p>
      </section>
    </PublicDocumentShell>
  );
}
