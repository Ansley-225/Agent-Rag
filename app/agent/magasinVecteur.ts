import { PineconeStore } from "@langchain/pinecone";
import { Pinecone, Index } from "@pinecone-database/pinecone";
import * as dotenv from "dotenv";
import { decoupePDF } from "./decoupePDF";
import { modelEmbedding } from "@/embeddingsModel";

dotenv.config();
//  ont met chaque varriable d'environement et le NAMESPACE dans une constante
const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
const PINECONE_INDEX = process.env.PINECONE_INDEX;
const PINECONE_NAMESPACE = "Ansley-Style";

if (!PINECONE_API_KEY || !PINECONE_INDEX) {
  throw new Error("Variables d'environnement Pinecone manquantes.");
}


let pineconeInstance: Pinecone | null = null;

//  creation d'un singleton Pinecone pour ne pas avoir plusieur instance 
const singletonPinecone = () => {
  if (!pineconeInstance) {
    pineconeInstance = new Pinecone({ apiKey: PINECONE_API_KEY });
  }
  return pineconeInstance;
};

//  creaation d'un singleton de l Index
let indexInstance: Index | null = null;
const singletonIndex = (): Index => {
  if (!indexInstance) {
    indexInstance = singletonPinecone().Index(PINECONE_INDEX); 
  }
  return indexInstance;
};

export const magasinVecteur = async (): Promise<PineconeStore> => {
  try {
    const index = singletonIndex();
    let magasin: PineconeStore;

    if (process.env.SHOULD_INDEX === "true") {
      const docs = await decoupePDF();

      if (!docs || docs.length === 0) {
        throw new Error("Erreur de traitement des données sources.");
      }

      magasin = await PineconeStore.fromDocuments(docs, modelEmbedding, {
        pineconeIndex: index,
        namespace: PINECONE_NAMESPACE,
      });
    } else {
      magasin = await PineconeStore.fromExistingIndex(modelEmbedding, {
        pineconeIndex: index,
        namespace: PINECONE_NAMESPACE,
      });
    }

    return magasin;
  } catch (e) {
    console.error("Erreur dans magasinVecteur :", e);

    const erreurSecurisee = new Error(
      "erreur interne lorsde l initialisation du magasin vectoriel",
    );
    throw erreurSecurisee;
  }
};
