const CSV_CONFIG_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQNB-CwaUVY6Zivali03k8Olrl4C_q6AlhpQlKXWKOVgKFDX2w1yGm_BeVWEdj6bBAGFpxpTAElduWa/pub?output=csv";

async function getActiveConcertConfig() {
  // Télécharge le CSV en contournant le cache du navigateur
  const response = await fetch(CSV_CONFIG_URL + "&t=" + Date.now());
  const csvText = await response.text();
  
  // Découpe le fichier ligne par ligne (en ignorant l'en-tête à l'index 0)
  const rows = csvText.split(/\r?\n/).slice(1);

  for (const row of rows) {
    if (!row.trim()) continue; // Ignore les lignes vides
    
    // Nettoie les guillemets éventuels et découpe les colonnes
    const cols = row.split(",").map(col => col.replace(/^"|"$/g, '').trim());
    
    // Vérifie si la case de la 1ère colonne est cochée ("TRUE")
    if (cols[0].toUpperCase() === "TRUE") {
      return {
        title: cols[1],
        urls: {
          exec: cols[2],
          dev:  cols[3]
        }
      };
    }
  }
  
  throw new Error("Aucun concert actif (case cochée TRUE) trouvé dans le Google Sheet.");
}
