import { createRetrieverTool } from "@langchain/classic/tools/retriever";
import { magasinVecteur } from "./magasinVecteur";
import { VectorStoreRetriever } from "@langchain/core/vectorstores";

// ============================================================
// CACHE (Singleton) : le retriever est coûteux à créer car il
// dépend de la connexion au vector store (Pinecone). On le stocke
// donc en mémoire au niveau du module pour ne le créer qu'UNE SEULE
// fois, même si l'agent appelle cet outil plusieurs fois de suite.
// ============================================================
let cachedRetriever: VectorStoreRetriever | null = null;

/**
 * Récupère (ou crée si besoin) le retriever connecté au vector store.
 * Le retriever est l'objet qui sait "chercher" les documents pertinents
 * dans la base vectorielle en fonction d'une requête.
 */
async function getSecureRetriever() {
  // Si on a déjà un retriever en cache, on le réutilise directement
  // (évite de rouvrir une connexion à Pinecone à chaque appel).
  if (!cachedRetriever) {
    // magasinVecteur() se connecte (ou crée) l'index Pinecone
    // et retourne un PineconeStore prêt à l'emploi.
    const vectorStore = await magasinVecteur();

    // On transforme le vector store en "retriever" configuré.
    cachedRetriever = vectorStore.asRetriever({
      // searchType "mmr" (Maximal Marginal Relevance) :
      // au lieu de retourner juste les documents les plus proches
      // de la requête, cet algorithme essaie aussi de diversifier
      // les résultats pour éviter d'avoir 5 documents qui disent
      // tous la même chose.
      searchType: "mmr",

      // k = nombre final de documents renvoyés au LLM après le
      // tri par pertinence/diversité (ici : 5 documents).
      k: 5,

      searchKwargs: {
        // fetchK = nombre de documents "candidats" récupérés AVANT
        // l'application de l'algorithme MMR. Plus ce nombre est grand,
        // plus l'algorithme a de choix pour diversifier les 5 résultats
        // finaux (mais plus la recherche initiale est coûteuse).
        fetchK: 20,
      },
    });
  }

  return cachedRetriever;
}

/**
 * Crée l'outil "information_Boutique" à donner à l'agent (LLM).
 * Cet outil permet au LLM d'aller chercher des informations dans
 * la base de connaissances de la boutique (produits, horaires, etc.)
 * au lieu d'inventer une réponse.
 */
export async function outilInformation() {
  try {
    // On récupère le retriever (créé une seule fois grâce au cache).
    const retriever = await getSecureRetriever();

    // createRetrieverTool transforme le retriever en "outil" au format
    // attendu par les agents LangChain (avec un nom + une description).
    return createRetrieverTool(retriever, {
      // Le "name" est l'identifiant technique de l'outil, utilisé en
      // interne par le LLM pour le sélectionner parmi plusieurs outils.
      name: "information_Boutique",

      // La "description" est LA partie la plus importante : c'est ce
      // que le LLM lit pour décider QUAND utiliser cet outil, et
      // comment se comporter avec les résultats qu'il renvoie.
      // Ici on lui dit explicitement de ne jamais halluciner une
      // réponse si l'information n'est pas trouvée.
      description: `Base de connaissances sur la boutique Ansley Style (produits, horaires, livraison, retours, etc.).
À utiliser pour répondre à toute question concernant la boutique.
Ne jamais inventer d'information : si la réponse n'est pas dans les documents retournés, dire clairement que l'information n'est pas disponible.`,
    });
  } catch (e) {
    // Si la création du retriever ou de l'outil échoue (ex: Pinecone
    // injoignable), on log l'erreur complète côté serveur pour le debug...
    console.error("Erreur interne dans l'outil information_Boutique :", e);

    // ...mais on ne renvoie qu'un message générique vers l'appelant,
    // pour ne pas exposer de détails techniques sensibles (clé API,
    // structure interne, etc.).
    const erreurSecurisee = new Error(
      "Une erreur est survenue lors de l'appel de l'outil.",
    );
    throw erreurSecurisee;
  }
}
