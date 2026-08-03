import { ChatGroq } from "@langchain/groq";
import * as dotenv from "dotenv";

dotenv.config();

// verification de la clé API de GROQ
if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY est manquant ");
}

// initialisation du medel

export const Groq = new ChatGroq({
  model: "llama-3.3-70b-versatile",
  temperature: 0,
  apiKey: process.env.GROQ_API_KEY,
  maxRetries: 3,
});
