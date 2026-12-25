// What documents this software may be used for, shown on every install at
// /electronic-signatures and confirmed by the sender before each send. The
// version is stored with each send, so the record shows which list the
// sender confirmed.

export const PERMITTED_USE_VERSION = "2026-12-25";
export const PERMITTED_USE_PATH = "/electronic-signatures";

export type UseSection = { heading: string; items: string[] };

/** Documents the US laws exclude from electronic signature (ESIGN 103, UETA 3). */
export const US_EXCLUDED_DOCUMENTS: string[] = [
  "Testamentos, codicilos e trusts testamentários.",
  "Adoção, divórcio e outras questões de direito de família.",
  "Ordens e notificações judiciais e documentos oficiais de processos, como petições e memoriais.",
  "Notificações de inadimplência, execução de hipoteca, despejo ou retomada relativas a um contrato de crédito ou de aluguel da residência principal.",
  "Avisos de cancelamento ou encerramento de serviços essenciais (água, aquecimento, energia).",
  "Avisos de cancelamento ou encerramento de benefícios de seguro de saúde ou de vida (exceto anuidades).",
  "Avisos de recall de produtos e de falhas relevantes que ponham em risco a saúde ou a segurança.",
  "Documentos que precisam acompanhar o transporte ou o manuseio de materiais perigosos, pesticidas ou outros materiais tóxicos ou perigosos.",
  "A maior parte do Uniform Commercial Code, exceto vendas e arrendamentos (por exemplo, títulos negociáveis, como notas promissórias destinadas a transferência).",
  "Qualquer outro documento que o seu estado ou país exija em papel, com reconhecimento em cartório ou com testemunhas presenciais, como muitas escrituras de imóveis.",
];

/** Documents that the EU and member states commonly keep out of simple e-signatures. */
export const EU_LIMITS: string[] = [
  "Contratos que criam ou transferem direitos sobre imóveis (exceto aluguel), para os quais a maioria dos Estados-membros exige forma notarial.",
  "Contratos que, por lei, exigem a participação de um tribunal, de uma autoridade pública ou de um notário.",
  "Contratos de fiança e de garantia prestados por consumidores, e questões de direito de família ou de sucessões, em muitos Estados-membros.",
  "Qualquer documento para o qual a sua lei exija assinatura eletrônica qualificada (QES), a menos que esta instalação tenha um provedor de assinatura, que o documento seja enviado com assinaturas qualificadas e que cada signatário tenha um certificado qualificado.",
];

export const WHAT_IT_IS: UseSection = {
  heading: "O que o SignuDoc é",
  items: [
    "Uma ferramenta para acordos comerciais comuns: contratos de venda e de prestação de serviços, acordos de confidencialidade (NDAs), cartas de oferta de emprego, pedidos de compra, formulários de consentimento e de aprovação e documentos semelhantes.",
    "Nos Estados Unidos, as assinaturas feitas aqui são assinaturas eletrônicas segundo a ESIGN e a UETA (e a ESRA de Nova York).",
    "Na União Europeia e no Reino Unido, são assinaturas eletrônicas simples (SES) segundo o eIDAS. Um tribunal não pode recusá-las só por serem eletrônicas, mas você pode precisar demonstrar quem assinou. O certificado de auditoria, o PDF selado e o código de acesso ou o código por e-mail, que são opcionais, ajudam nisso.",
  ],
};

export const WHAT_IT_IS_NOT: UseSection = {
  heading: "O que o SignuDoc não é",
  items: [
    "Não é, por padrão, uma assinatura eletrônica avançada (AdES) ou qualificada (QES) segundo o eIDAS. Uma instalação pode adicionar um provedor de assinatura, e então o remetente pode pedir que cada signatário assine por meio dele, em nome próprio, com uma assinatura avançada ou qualificada. Sem um provedor, o selo dos PDFs finalizados é o da própria instalação ou, com um certificado de selo comprado pela organização, um selo eletrônico avançado da organização, não dos signatários.",
    "Não é, por padrão, um sistema validado segundo a FDA 21 CFR Part 11. Um administrador pode ativar o modo Part 11 (os signatários assinam com contas próprias confirmadas e senha, e cada assinatura mostra seu significado), mas sua organização ainda precisa validar a instalação, escrever e seguir os próprios procedimentos e certificar suas assinaturas eletrônicas junto à FDA.",
    "Não é um serviço coberto pela HIPAA. Não envie informações de saúde protegidas, a menos que sua organização tenha os próprios acordos e controles para cada serviço que a instalação usa.",
    "Não é um sistema de avisos legais ao consumidor, além da concordância com registros eletrônicos que cada signatário dá. Se uma lei exigir que você entregue avisos específicos ao consumidor por meio eletrônico, confira se as regras dela são cumpridas.",
    "Não é orientação jurídica. Quem administra esta instalação decide para quais documentos ela pode ser usada.",
  ],
};
