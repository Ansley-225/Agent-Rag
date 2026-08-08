import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { outilInformation } from "./outil";
import { Groq } from "@/Groq";
import { HumanMessage } from "@langchain/core/messages";

import * as dotenv from "dotenv";

dotenv.config();

const MAX_ITERATIONS = 5;

export async function agent() {
  try {
    // Validation et récupération de l'outil
    const outil = await outilInformation();
    if (!outil) {
      throw new Error("outil n'est pas disponible");
    }

    return createReactAgent({
      llm: Groq,
      tools: [outil],
      messageModifier: `
        tu est un agent commercial dans la boutique ANsley Style , tu est sympa et tu salut et te presente dans ton premier message
        tu t appelle Inaya tu est un fille , tu utilse l outil pour repondre au question des client
        si la reponse n est pas dans l outil repond que tu n a pas d information a ce sujet 


        `,
    });
  } catch (e) {
    console.error("erreur dans l Agent", e);
    const erreurSecurisee = new Error("erreur inter dans l Agent ");
    throw erreurSecurisee;
  }
}
// ***********************************
export async function askAgentSimple(
  question: string,
  agent: any,
): Promise<string> {
  const messages = [new HumanMessage(question)];
  const response = await agent.invoke({ messages });
  return response.messages[response.messages.length - 1].content;
}

async function main() {
  const monAgent = await agent();
  const reponse = await askAgentSimple(
    "Bonjour, avez-vous des robes en soie ?",
    monAgent,
  );
  console.log("Réponse de Inaya :", reponse);
}

main().catch((e) => {
  console.error("Erreur au lancement :", e);
});