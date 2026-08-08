import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import{Document}from"@langchain/core/documents"
import path from "path";
import { fileURLToPath } from "url";

// Simulation de __dirname pour les modules ES
const __filename=fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)


export const chargePDF= async ():Promise<Document[]>=>{


    try {
      // Construction du chemin absolu vers le fichier
      const chemin = path.join(__dirname, "../../public/document/ansley.pdf");
      // Initialisation du chargeur PDF
      const chargeurPDF = new PDFLoader(chemin, { splitPages: true });
      const PDF = await chargeurPDF.load();
      return PDF;
    } catch (e) {
      // log de l'erreur vrai
      console.error("erreur lors du chargement du PDF", e);
      //   creation d'une erreur personnalisé
      const erreurSecuriee = new Error(
        "Erreur interne lors de la récupération des données.",
      );
     
      throw erreurSecuriee;
    }
}

