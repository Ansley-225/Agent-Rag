import { CohereEmbeddings } from "@langchain/cohere";
import * as dotenv from "dotenv";

dotenv.config();

if (!process.env.COHERE_API_KEY){
    throw new Error("la clé API de COHERE est manquante");
}
  export const modelEmbedding = new CohereEmbeddings({
    model: "embed-multilingual-v3.0",
    apiKey: process.env.COHERE_API_KEY,
  });
