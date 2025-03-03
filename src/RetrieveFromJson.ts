import { MistralAIEmbeddings } from "@langchain/mistralai";
import { readFileSync } from "fs";
import { TextLoader } from "langchain/document_loaders/fs/text";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";
import { ChatPromptTemplate, PromptTemplate } from "@langchain/core/prompts";
import {
  Runnable,
  RunnablePassthrough,
  RunnableSequence,
} from "@langchain/core/runnables";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

import { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import { Document } from "@langchain/core/documents";

export async function retrievel(llm: Runnable<BaseLanguageModelInput>) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  console.log("Levantando Archivo");
  const file = readFileSync(
    path.join(__dirname, "../data/expedienteShort.json"),
    {
      encoding: "utf8",
    }
  );
  console.log("Archivo levantando");

  const expedientes = JSON.parse(file);
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 70,
    chunkOverlap: 15,
  });

  const embebing = new MistralAIEmbeddings();
  const vectorStore = new MemoryVectorStore(embebing);

  const docs: Document[] = [];
  for (const element of expedientes) {
    const jsonString = JSON.stringify(element);

    // Aplicar el splitter directamente al string del JSON
    const splits = await splitter.splitText(jsonString);

    // Convertir cada fragmento en un Documento
    const splitDocs = splits.map(
      (chunk) => new Document({ pageContent: chunk })
    );
    //console.log(splitDocs);

    docs.push(...splitDocs);
  }

  await vectorStore.addDocuments(docs);

  /*const loader = new TextLoader(
    path.join(__dirname, "../data/expedientesShort2.json")
  );
*/
  /*const positions = expedientes.map((e: any, i: number) => ({ id: i }));

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 100,
    chunkOverlap: 20,
  });

  const docs: Document[] = [];
  //const expedienteString = expedientes.map((e: any) => JSON.stringify(e));
  expedientes.forEach((element: any, i: number) => {
    docs.push(new Document({ pageContent: JSON.stringify(element) }));
  });
  const embebing = new MistralAIEmbeddings();
  //const docs = await embebing.([...expedienteString]);

  const allSplits = await splitter.splitDocuments(docs);

  const vectorStore = new MemoryVectorStore(embebing);
  await vectorStore.addDocuments(allSplits);
  console.log("---------------- vector creado --------------");
  console.log(allSplits);*/

  /* const vectorStore = await MemoryVectorStore.fromDocuments(
    docs,
    new MistralAIEmbeddings()
  );*/

  //const docs = await loader.load();
  // Load the docs into the vector store
  // console.log(docs);

  const queryOutput = z.object({
    query: z
      .string()
      .describe(
        "Una respuesta sintacticamente y semanticamente correcta en espaniol."
      ),
  });

  //  console.log(
  ///  await vectorStore.similaritySearch("Carece de Validez Administrativa")
  // );
  const vectorStoreRetriever = vectorStore.asRetriever();

  const reduceData3 = await vectorStoreRetriever.invoke(
    "Cuantos expedientes hay creados por JSTACCO?"
  );
  console.log({ reduceData3 });

  const reduceData = await vectorStore.similaritySearch(
    "listame los expedientes creados por JSTACCO dame anio y numero",
    180
  );
  const reduceData2 = await vectorStore.similaritySearch(
    "Cuantos expedientes hay?"
  );

  console.log({ reduceData, reduceData2 });
  // Create a system & human prompt for the chat model
  const SYSTEM_TEMPLATE = `Use the following pieces of context to answer the question at the end.
    Es una json con una lista de expedientes de un sistema de gestion de expedientes .
    ----------------
    ${reduceData.map((document) => document.pageContent).join("\n\n")}`;

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", SYSTEM_TEMPLATE],
    ["human", "{question}"],
  ]);

  /*const chain = RunnableSequence.from([
    {
      question: new RunnablePassthrough(),
    },
    prompt,
    llm,
  ]);*/
  /*const answer = await chain.invoke("Cuantos expedientes hay?");

  const answer2 = await chain.invoke(
    "Cuantos expedientes hay creados por FCUELLO?"
  );
  const answer3 = await chain.invoke(
    "Dame los codigoExpediente e id de los expedientes creados en la reparticion  OPT#SGP"
  );

  console.log({
    res1: answer.content,
    res2: answer2.content,
    res3: answer3.content,
  });
*/
  // const res = await vectorStore.similaritySearch("2022");

  //console.log(res);
  //const answer = await vectorStoreRetriever.invoke(prompQuery);

  const chain = RunnableSequence.from([
    {
      question: new RunnablePassthrough(),
    },
    prompt,
    llm,
  ]);

  const answer = await chain.invoke(
    "listame los expedientes creados por JSTACCO dame anio y numero"
  );
  console.log(answer);
}
