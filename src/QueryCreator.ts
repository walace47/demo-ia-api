import { ChatGroq } from "@langchain/groq";
import { pull } from "langchain/hub";
import { z } from "zod";
import { ChatPromptTemplate, PromptTemplate } from "@langchain/core/prompts";
import { InputStateAnnotation } from "./models/States.js";
import { DB_CONFIG, llm, queryPromp } from "./config.js";
import {
  RunnablePassthrough,
  RunnableSequence,
} from "@langchain/core/runnables";
import { ChatMessage } from "models/ChatHistory.js";
import { BaseMessageLike } from "@langchain/core/messages.js";
import { ChatMistralAI, MistralAI } from "@langchain/mistralai";
import OracleDB from "oracledb";
import { response } from "express";

export async function queryCreator(
  llmGroq: ChatGroq,
  db_description: string,
  query: string
) {
  const queryPromptTemplate = await pull<ChatPromptTemplate>(
    "langchain-ai/sql-query-system-prompt"
  );

  const queryOutput = z.object({
    query: z.string().describe("Syntactically valid SQL query."),
  });
  const structuredLlm = llmGroq.withStructuredOutput(queryOutput);

  const writeQuery = async (state: typeof InputStateAnnotation.State) => {
    const promptValue = await queryPromptTemplate.invoke({
      dialect: "oracledb",
      top_k: 100000,
      table_info: db_description,
      input: state.question,
    });
    const result = await structuredLlm.invoke(promptValue);
    return result;
  };

  const result = await writeQuery({ question: query });
  return result;
}

export async function queryCreator2(
  llmGroq: ChatMistralAI,
  db_description: string,
  messages: ChatMessage[],
  query: string
) {
  const queryOutput = z.object({
    query: z
      .string()
      .describe(
        "Si el usuario consulta datos sobre alguna tabla del esquema proporcionado retornar una query sintacticamente correcta usando oracleDB, Sino retornar ''."
      ),
    resp: z
      .string()
      .describe(
        "Es parte de la respuesta humana como humano que complementa la respuesta general"
      ),
    ejecutar: z
      .boolean()
      .describe(
        "Es true si quiere ejecutar la sentencia, poniendo la palabra ejecutar sino es false"
      ),
  });
  const PROMP = queryPromp + db_description;

  // const arrayMessage = messages.map((e) => [e.role, e.content]);
  const prompt = [
    { role: "system", content: PROMP, type: "" },
    ...messages,
    { role: "user", content: query, type: "" },
  ];
  const prompt2 = ChatPromptTemplate.fromMessages([
    ["system", PROMP],
    ["human", "{question}"],
  ]);

  const formattedMessages: BaseMessageLike[] = prompt.map((msg) => ({
    content: msg.content,
    role: msg.role, // Ajusta esto según la estructura esperada
  }));
  const structuredLlm = llmGroq.withStructuredOutput(queryOutput);

  const result = await structuredLlm.invoke(formattedMessages);
  console.log(result);
  let data = null;
  if (result.ejecutar) {
    data = await queryOracleDB(result.query.replace(";", ""));
  }
  return { query: result.resp + "\n" + result.query, data };
}

/**
 * Executes an OracleDB query with the provided SQL string and parameters.
 *
 * Establishes a connection to the database using the configuration specified
 * in DB_CONFIG, runs the query, and returns the result rows. Closes the
 * connection after execution.
 *
 * @param query - The SQL query string to be executed.
 * @param params - An optional array of parameters to be bound to the query.
 * @returns A promise that resolves to the rows of the query result.
 * @throws Will throw an error if the query execution or connection closure fails.
 */

async function queryOracleDB(query: string, params: any[] = []) {
  let connection: OracleDB.Connection | undefined;

  try {
    connection = await OracleDB.getConnection(DB_CONFIG);
    const result = await connection.execute(query, params, {
      outFormat: OracleDB.OUT_FORMAT_OBJECT,
    });
    return result.rows;
  } catch (error) {
    console.error("Error ejecutando la consulta:", error);
  } finally {
    if (connection) {
      try {
        await connection.close();
        console.log("Conexión cerrada");
      } catch (closeError) {
        console.error("Error cerrando la conexión:", closeError);
      }
    }
  }
}
