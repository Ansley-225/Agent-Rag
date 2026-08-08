import{RecursiveCharacterTextSplitter}from"@langchain/textsplitters"
import { Document } from "@langchain/core/documents";
import { chargePDF } from "./chargePDF";

export const decoupePDF= async ():Promise<Document[]>=>{

  
    try {
          const PDF = await chargePDF();
        const pdfDecouper= new RecursiveCharacterTextSplitter({
            chunkOverlap:200,
            chunkSize:1000
        })

        const documents= await pdfDecouper.splitDocuments(PDF)
        return documents
    } catch (e) {
        console.error("erreur lors de la decoupe du PDF dans le fichier decoupePDF",e)

        const erreurSécurisee= new Error("erreur interne lors du decoupage du PDF")
        throw erreurSécurisee
    }
}