const CSV_CONFIG_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQomCmMjnaKWXxK7zr38eFMDA6p-W4mBtVliWNn1UpBzytPtab67Uj1TSPzgY35UGXWWumoExSla_C4/pub?gid=631572937&single=true&output=csv";
const CACHE_KEY = "cclp_active_concert_v1";

// Index des colonnes dans Data2 (A=0, B=1, C=2, D=3, E=4)
const IDX_ACTIF = 0; // Col A : Checkbox Actif
const IDX_DATE  = 2; // Col C : Date du concert
const IDX_EXEC  = 4; // Col E : Google App PROD (/exec)

async function fetchFreshConcertConfig() {
  const response = await fetch(CSV_CONFIG_URL + "&t=" + Date.now());
  const csvText = await response.text();
  const rows = csvText.split(/\r?\n/).slice(1);

  for (const row of rows) {
    if (!row.trim()) continue;
    const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => col.replace(/^"|"$/g, '').trim());
    if (cols[IDX_ACTIF] && cols[IDX_ACTIF].toUpperCase() === "TRUE") {
      const config = {
        title: "CCLP " + cols[IDX_DATE],
        url: cols[IDX_EXEC]
      };
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(config));
      } catch (e) {}
      return config;
    }
  }

  throw new Error("Aucun concert actif (case cochée TRUE) trouvé dans Data2.");
}

// Retourne le cache immédiatement (0 ms) s'il existe, et exécute onUpdate(freshConfig) en arrière-plan si le concert a changé
async function getActiveConcertConfig(onUpdate) {
  let cached = null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      cached = JSON.parse(raw);
    }
  } catch (e) {}

  if (cached && cached.url) {
    // Vérification en arrière-plan auprès de Google Sheets
    fetchFreshConcertConfig()
      .then(fresh => {
        if (fresh.url !== cached.url && typeof onUpdate === "function") {
          onUpdate(fresh);
        }
      })
      .catch(err => console.warn("Mise à jour config en arrière-plan échouée :", err));

    return cached;
  }

  // Aucun cache (1re visite) : attendre la réponse réseau
  return await fetchFreshConcertConfig();
}
