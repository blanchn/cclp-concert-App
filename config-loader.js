const CSV_CONFIG_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQomCmMjnaKWXxK7zr38eFMDA6p-W4mBtVliWNn1UpBzytPtab67Uj1TSPzgY35UGXWWumoExSla_C4/pub?gid=631572937&single=true&output=csv";

// Index des colonnes dans Data2 (A=0, B=1, C=2, D=3, E=4, F=5)
const IDX_ACTIF = 0; // Col A : Checkbox Actif
const IDX_DATE  = 2; // Col C : Date du concert
const IDX_EXEC  = 4; // Col E : Google App PROD (/exec)
const IDX_DEV   = 5; // Col F : Google App DEV (/dev)

async function getActiveConcertConfig() {
  // 1. Télécharge le CSV en contournant le cache du navigateur
  const response = await fetch(CSV_CONFIG_URL + "&t=" + Date.now());
  const csvText = await response.text();
  
  // 2. Découpe le fichier ligne par ligne (en ignorant l'en-tête à l'index 0)
  const rows = csvText.split(/\r?\n/).slice(1);

  for (const row of rows) {
    if (!row.trim()) continue; // Ignore les lignes vides
    
    // 3. Découpe les colonnes en gérant les guillemets
    const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => col.replace(/^"|"$/g, '').trim());
    
    // 4. Vérifie si la case de la colonne A est cochée ("TRUE")
    if (cols[IDX_ACTIF] && cols[IDX_ACTIF].toUpperCase() === "TRUE") {
      return {
        title: "CCLP " + cols[IDX_DATE],
        urls: {
          exec: cols[IDX_EXEC],
          dev:  cols[IDX_DEV]
        }
      };
    }
  }
  
  throw new Error("Aucun concert actif (case cochée TRUE) trouvé dans Data2.");
}
