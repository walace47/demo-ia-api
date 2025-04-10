import { MistralAIEmbeddings } from "@langchain/mistralai";
import { readFileSync } from "fs";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import path from "path";
import { fileURLToPath } from "url";
import { ChatPromptTemplate, PromptTemplate } from "@langchain/core/prompts";
import {
  Runnable,
  RunnablePassthrough,
  RunnableSequence,
} from "@langchain/core/runnables";

import { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import { Document } from "@langchain/core/documents";

export async function retrievel(
  llm: Runnable<BaseLanguageModelInput>,
  jsonData: string,
  query: string
) {
  const expedientes = JSON.parse(jsonData);

  const docs: Document[] = [];
  expedientes.forEach((element: any, i: number) => {
    docs.push(
      new Document({ pageContent: "{" + JSON.stringify(element) + "}" })
    );
  });
  /*const embebing = new MistralAIEmbeddings();

  const vectorStore = new MemoryVectorStore(embebing);
  await vectorStore.addDocuments(docs);

  console.log("---------------- vector creado --------------");

  const vectorStoreRetriever = vectorStore.asRetriever();

  const reduceData = await vectorStoreRetriever.invoke(
    "listame los expedientes creados por FCUELLO dame anio y numero"
  );
  console.log(reduceData);*/
  /*
  const reduceData3 = await vectorStoreRetriever.invoke(
    "Cuantos expedientes hay creados por JSTACCO?"
  );
  console.log({ reduceData3 });

 
  const reduceData2 = await vectorStore.similaritySearch(
    "Cuantos expedientes hay?"
  );

  console.log({ reduceData, reduceData2 });*/
  // Create a system & human prompt for the chat model

  const SYSTEM_TEMPLATE = `Use the following pieces of context to answer the question at the end.
    Es una json con una lista de expedientes de un sistema de gestion de expedientes .
    ----------------
    ${docs.map((document) => document.pageContent).join("\n\n")}`;

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", SYSTEM_TEMPLATE],
    ["human", "{question}"],
  ]);

  const chain = RunnableSequence.from([
    {
      question: new RunnablePassthrough(),
    },
    prompt,
    llm,
  ]);

  const answer = await chain.invoke(query);
  return answer.content;
}

export async function retrievel2(
  llm: Runnable<BaseLanguageModelInput>,
  jsonData: string,
  query: string
) {
  const expedientes = JSON.parse(jsonData);

  const docs: Document[] = [];
  expedientes.forEach((element: any, i: number) => {
    docs.push(
      new Document({ pageContent: "{" + JSON.stringify(element) + "}" })
    );
  });

  const SYSTEM_TEMPLATE = `Use the following pieces of context to answer the question at the end.
    Es una json con una lista de expedientes de un sistema de gestion de expedientes .
    ----------------
    ${docs.map((document) => document.pageContent).join("\n\n")}`;

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", SYSTEM_TEMPLATE],
    ["human", "{question}"],
  ]);

  const chain = RunnableSequence.from([
    {
      question: new RunnablePassthrough(),
    },
    prompt,
    llm,
  ]);

  const answer = await chain.invoke(query);
  return answer.content;
}
