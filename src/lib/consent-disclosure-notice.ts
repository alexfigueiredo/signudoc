// The notice an administrator agrees to before their own words replace the
// standard disclosure signers read. Kept apart from
// electronic-records-disclosure.ts, which runs only on the server, so the
// Organization form can show the same words.

/**
 * The notice an administrator must agree to before saving their own words
 * in place of the standard disclosure. The Organization form shows these
 * words, and the site audit trail keeps the version with each agreement, so
 * change the version whenever the words change.
 */
export const CUSTOM_DISCLOSURE_NOTICE_VERSION = "2026-12-25";

export const CUSTOM_DISCLOSURE_NOTICE = {
  title: "Antes de mudar o termo que os signatários aceitam",
  paragraphs: [
    {
      lead: null,
      text: "O texto padrão informa aos signatários o que a lei americana E-SIGN Act exige antes que um consumidor concorde em assinar eletronicamente: que ele pode preferir o papel, como obter uma cópia em papel, como retirar a concordância e o que isso significa, e de que dispositivo e programas precisa. Se você remover ou alterar qualquer uma dessas informações, as assinaturas e os registros eletrônicos dos seus signatários podem não ser válidos segundo a E-SIGN ou outras leis do lugar onde você ou eles estão.",
    },
    {
      lead: "Mais uma coisa, de nós para você:",
      text: "somos da área de software, não advogados. Nada no SignuDoc, nem mesmo o texto padrão que incluímos para os seus signatários, é orientação jurídica, e não podemos prometer que qualquer redação terá validade entre você e quem assina. Antes de contar com este texto como parte de um acordo legal, consulte seu próprio advogado, que conhece o seu negócio e sabe onde estão os seus signatários.",
    },
  ],
  agree: "Concordo",
} as const;

/** Shown under the disclosure box in Settings, before anything is saved. */
export const CUSTOM_DISCLOSURE_LEGAL_NOTE =
  "Não somos advogados, e nada aqui é orientação jurídica, nem mesmo o texto padrão que incluímos para os seus signatários. Consulte seu próprio advogado sobre qualquer redação antes de contar com ela.";

/**
 * A disclosure tidied the way it is stored: the same line endings and the
 * ends trimmed. Empty means there is none.
 */
export function tidyDisclosureText(text: string | null | undefined): string {
  return (text ?? "").replace(/\r\n?/g, "\n").trim();
}
