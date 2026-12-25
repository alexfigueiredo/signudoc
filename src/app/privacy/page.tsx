import type { Metadata } from "next";

import { LegalInlineText } from "@/components/layout/legal-inline-text";
import { PublicDocumentShell } from "@/components/layout/public-document-shell";
import { requireHostedMode } from "@/lib/hosted-pages";
import { buildLegalContactParts } from "@/lib/legal";
import { findPublicSupportAddress } from "@/lib/public-contact";

export const metadata: Metadata = {
  description:
    "Saiba como o SignuDoc coleta, usa, compartilha, retém e protege informações em seu serviço público de assinatura eletrônica nos Estados Unidos.",
  title: "Política de privacidade | SignuDoc",
};

export default async function PrivacyPage() {
  await requireHostedMode();

  const privacyAddress = await findPublicSupportAddress();

  return (
    <PublicDocumentShell
      description="Esta Política de privacidade descreve as categorias de informações que o SignuDoc coleta, como usamos e compartilhamos essas informações, os direitos dos usuários e como falar conosco sobre pedidos de privacidade."
      lastUpdated="25 de março de 2026"
      title="Política de privacidade"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          1. Escopo e finalidade do serviço
        </h2>
        <p>
          O SignuDoc é um serviço de assinatura eletrônica voltado aos Estados
          Unidos, projetado para acordos comerciais comuns e processos
          comerciais semelhantes. Esta Política de privacidade se aplica a
          titulares de contas, signatários, visitantes do site e pessoas que
          entram em contato com o suporte do SignuDoc.
        </p>
        <p>
          O SignuDoc não se destina a processos de avisos ao consumidor exigidos
          por lei que precisem de um procedimento separado de consentimento do
          consumidor segundo a E-SIGN. Se um remetente usar o SignuDoc fora
          desse escopo, continuará responsável por garantir que o processo seja
          juridicamente adequado.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          2. Informações que coletamos
        </h2>
        <p>Podemos coletar as seguintes categorias de informações:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Informações da conta</strong>, como nome, endereço de
            e-mail, credenciais de senha, situação da verificação de e-mail,
            dados de sessão e atualizações do perfil.
          </li>
          <li>
            <strong>Dados de documentos e do processo</strong>, como PDFs
            enviados, títulos de documentos, número de páginas, campos
            posicionados, ordem dos signatários, status do documento e metadados
            relacionados.
          </li>
          <li>
            <strong>Dados de signatários e assinaturas</strong>, como nomes e
            endereços de e-mail dos signatários, assinaturas digitadas, imagens
            de assinaturas desenhadas, datas, textos preenchidos, caixas de
            seleção marcadas e motivos de recusa.
          </li>
          <li>
            <strong>Dados de auditoria e segurança</strong>, como endereço IP,
            informações do navegador ou do dispositivo, data e hora,
            identificadores de token, eventos de acesso a registros, de envio,
            de lembrete e de assinatura, e trilhas de auditoria geradas pelo
            sistema.
          </li>
          <li>
            <strong>Dados de suporte e de comunicação</strong>, como e-mails que
            você envia ao SignuDoc, pedidos de encerramento de conta, pedidos
            sobre privacidade e comentários sobre acessibilidade ou problemas do
            produto.
          </li>
          <li>
            <strong>Cookies e dados locais</strong>, como cookies de
            autenticação, informações de sessão e os poucos dados no navegador
            necessários para operar o aplicativo com segurança.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          3. De onde vêm as informações
        </h2>
        <p>Coletamos informações diretamente de você quando você:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>cria ou usa uma conta;</li>
          <li>envia um arquivo ou um documento para assinatura;</li>
          <li>conclui, recusa ou baixa um pacote de assinatura;</li>
          <li>se comunica conosco por e-mail ou pelos canais de suporte; ou</li>
          <li>navega pelo site ou interage com ele.</li>
        </ul>
        <p>
          Também geramos informações automaticamente quando o SignuDoc registra
          eventos de auditoria, envia e-mails transacionais, protege sessões,
          aplica limites de uso ou armazena registros concluídos.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          4. Como usamos as informações
        </h2>
        <p>Podemos usar as informações para:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>criar e gerenciar contas;</li>
          <li>
            realizar processos de assinatura e entregar os pacotes de documentos
            concluídos;
          </li>
          <li>
            verificar endereços de e-mail e enviar mensagens transacionais;
          </li>
          <li>
            manter o histórico dos documentos, as trilhas de auditoria e os
            registros de segurança;
          </li>
          <li>prevenir fraude, abuso e acesso não autorizado;</li>
          <li>responder a pedidos de suporte, privacidade e acessibilidade;</li>
          <li>
            cumprir obrigações legais, fazer valer acordos e resolver disputas;
            e
          </li>
          <li>
            melhorar a confiabilidade, a segurança e a facilidade de uso do
            serviço.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          5. Como compartilhamos informações
        </h2>
        <p>
          Podemos compartilhar informações com prestadores de serviços que nos
          ajudam a operar o SignuDoc, como provedores de autenticação,
          armazenamento em nuvem, envio de e-mails, hospedagem, infraestrutura,
          registros de log, segurança e suporte ao cliente.
        </p>
        <p>
          Também podemos divulgar informações quando for razoavelmente
          necessário para cumprir a lei, responder a processos legais, proteger
          os direitos ou a segurança do SignuDoc, dos usuários ou do público, ou
          em conexão com uma fusão, aquisição, financiamento ou venda de ativos.
        </p>
        <p>
          O SignuDoc não foi criado como um serviço sustentado por publicidade.
          Se isso mudar, atualizaremos esta Política de privacidade antes de
          usar informações pessoais de forma substancialmente diferente.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          6. Retenção
        </h2>
        <p>
          Rascunhos não enviados e os documentos de origem que eles contêm podem
          ser excluídos após um período de inatividade, como 30 dias sem
          atividade do remetente.
        </p>
        <p>
          Documentos concluídos, recusados e cancelados permanecem disponíveis
          enquanto sua conta estiver ativa, para que você possa acessar os
          documentos assinados e o histórico de auditoria. Também mantemos os
          registros de auditoria e de segurança relacionados pelo tempo
          razoavelmente necessário para operar o serviço, prevenir abusos,
          cumprir obrigações legais, resolver disputas e fazer valer acordos.
        </p>
        <p>
          Se você encerrar sua conta, poderemos oferecer um período limitado
          para exportação e, depois, excluir os arquivos armazenados e os
          registros relacionados, exceto informações limitadas de que precisemos
          para segurança, prevenção de fraudes, cumprimento da lei ou resolução
          de disputas.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          7. Segurança
        </h2>
        <p>
          O SignuDoc usa salvaguardas administrativas, técnicas e físicas
          projetadas para proteger informações pessoais, incluindo controles de
          acesso autenticado, registros de auditoria, limites de uso, cabeçalhos
          de segurança e controles de armazenamento em nuvem. Nenhum sistema é
          perfeitamente seguro, e não podemos garantir segurança absoluta.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          8. Seus direitos de privacidade
        </h2>
        <p>
          Dependendo de onde você mora e da natureza da sua relação com o
          SignuDoc, você pode ter direito a:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            saber quais informações pessoais mantemos sobre você ou acessá-las;
          </li>
          <li>pedir a correção de informações incorretas;</li>
          <li>
            pedir a exclusão de informações, com as exceções previstas em lei;
          </li>
          <li>
            receber uma cópia de certas informações que podemos fornecer
            manualmente;
          </li>
          <li>
            retirar o consentimento quando uma atividade de tratamento depender
            dele; e
          </li>
          <li>
            não sofrer discriminação por exercer os direitos de privacidade
            aplicáveis.
          </li>
        </ul>
        <p>
          Residentes da Califórnia também podem ter o direito de pedir as
          categorias e os dados pessoais específicos que coletamos sobre eles,
          de pedir a correção de informações pessoais incorretas e de pedir a
          exclusão, observadas as exceções aplicáveis.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          9. Como exercer seus direitos
        </h2>
        <p>
          <LegalInlineText
            parts={buildLegalContactParts("privacy_rights", privacyAddress)}
          />
        </p>
        <p>
          Podemos pedir que você confirme sua identidade antes de atendermos a
          um pedido. Por exemplo, podemos pedir que você confirme que controla o
          endereço de e-mail em questão, identifique atividades recentes da
          conta ou forneça detalhes do documento suficientes para localizarmos
          os registros que você quer que analisemos.
        </p>
        <p>
          Quando a lei da Califórnia se aplica, buscamos responder em até 45
          dias corridos após um pedido verificável e podemos prorrogar esse
          prazo uma vez por mais 45 dias, quando permitido por lei. Quando o
          GDPR ou leis semelhantes se aplicam, buscamos responder em até um mês,
          com as prorrogações legais cabíveis para pedidos complexos ou
          numerosos.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          10. Cookies e armazenamento local
        </h2>
        <p>
          O SignuDoc usa cookies e tecnologias semelhantes principalmente para
          autenticação, continuidade da sessão, segurança e estado básico do
          aplicativo. Também podemos armazenar algumas configurações locais
          necessárias para o uso do aplicativo, como preferências de interface e
          o estado das páginas de processos em andamento. Nos processos do
          remetente, a visualização de PDFs em rascunho pode ficar armazenada
          localmente no navegador (IndexedDB) por até 24 horas, para tornar mais
          rápida a preparação do documento.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          11. Crianças e uso internacional
        </h2>
        <p>
          O SignuDoc não é direcionado a crianças menores de 13 anos, e não
          coletamos intencionalmente informações pessoais de crianças por meio
          do serviço. Se você acredita que uma criança nos forneceu informações
          pessoais, fale conosco para que possamos analisar e resolver a
          situação.
        </p>
        <p>
          O SignuDoc é operado para uso comercial voltado aos Estados Unidos. Se
          você acessar o serviço de fora dos Estados Unidos, entende que as
          informações podem ser tratadas e armazenadas nos Estados Unidos ou em
          outros lugares onde nossos prestadores de serviços operam.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-(--fg)">
          12. Alterações e contato
        </h2>
        <p>
          Podemos atualizar esta Política de privacidade periodicamente,
          publicando uma versão revisada nesta página. Alterações relevantes
          passam a valer quando publicadas, a menos que uma data posterior seja
          informada.
        </p>
        <p>
          <LegalInlineText
            parts={buildLegalContactParts("privacy_contact", privacyAddress)}
          />
        </p>
      </section>
    </PublicDocumentShell>
  );
}
