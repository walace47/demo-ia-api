import { z } from "zod";
import { ChatGroq } from "@langchain/groq";
import { SqlDatabase } from "langchain/sql_db";
import { DataSource } from "typeorm";
import { pull } from "langchain/hub";
import { ChatPromptTemplate, PromptTemplate } from "@langchain/core/prompts";
import { InputStateAnnotation } from "States.js";
import { fileURLToPath } from "url";
import { config } from "dotenv";
import path from "path";
import fs from "fs";
import { JSONLoader } from "langchain/document_loaders/fs/json";
import { Document } from "@langchain/core/documents";
import { ChatMistralAI } from "@langchain/mistralai";

import { retrievel } from "./RetrieveFromJson.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
config({ path: path.join(__dirname, "../.env") });

const loader = new JSONLoader(
  path.join(__dirname, "../data/expedientesShort2.json")
);

const db_description = fs.readFileSync(
  path.join(__dirname, "../esquemas.sql"),
  "utf8"
);

const llmGroq = new ChatGroq({
  model: "mixtral-8x7b-32768",
  temperature: 0,
});

const llm = new ChatMistralAI({
  model: "mistral-large-latest",
  maxRetries: 2,
  temperature: 0,
});
async function queryCreator() {
  const datasource = new DataSource({
    type: "oracle",
    connectString: process.env.ORACLE_CONNECTION_STRING,
    username: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
  });
  const db = await SqlDatabase.fromDataSourceParams({
    appDataSource: datasource,
  });

  console.log("---------- run query ----------");

  const queryPromptTemplate = await pull<ChatPromptTemplate>(
    "langchain-ai/sql-query-system-prompt"
  );

  const queryOutput = z.object({
    query: z.string().describe("Syntactically valid SQL query."),
  });
  const structuredLlm = llmGroq.withStructuredOutput(queryOutput);

  const writeQuery = async (state: typeof InputStateAnnotation.State) => {
    const promptValue = await queryPromptTemplate.invoke({
      dialect: db.appDataSourceOptions.type,
      top_k: 100000,
      table_info: db_description,
      input: state.question,
    });
    const result = await structuredLlm.invoke(promptValue);
    return result;
  };

  const result = await writeQuery({
    question:
      "Dame la lista de expedientes su descripcion y usuario creador y tambien su nro sade y listame sus documentos asociados, de los documentos dame el id y el nro sade o codigo sade del documento",
  });
  console.log(result);
}

async function main() {
  //await queryCreator();
  await retrievel(llm);
}

const formatDocumentsAsString = (documents: Document[]) => {
  //console.log(documents);
  const res = documents.map((document) => document.pageContent).join("\n\n");
  //console.log(res);
  return res;
};

main();
