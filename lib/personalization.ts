// =============================================
// Personnalisation du récit par le prénom choisi.
// Le jeton {prenom_clause} reste absent quand le joueur n'a pas donné de nom.
// =============================================

export function personalizeText(text: string, playerName: string): string {
  const name = playerName.trim()
  const nameClause = name ? ` Il vous appelle « ${name} » et vous fait signe d'entrer.` : ""
  return text
    .replace(/\s*\{prenom_clause\}/g, nameClause)
    .replace(/[ \t]{2,}/g, " ")
}
