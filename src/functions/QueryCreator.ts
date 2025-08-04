import { z } from "zod";
import { DB_CONFIG, queryPromp } from "../config/config.js";
import { ChatMessage } from "models/ChatHistory.js";
import { BaseMessageLike } from "@langchain/core/messages.js";
import { ChatMistralAI } from "@langchain/mistralai";
import OracleDB from "oracledb";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export async function queryCreator(
  llm: ChatGoogleGenerativeAI,
  db_description: string,
  messages: ChatMessage[],
  query: string
) {
  console.log("consulta:", { query });
  const queryOutput = z.object({
    query: z
      .string()
      .describe(
        "Si el usuario consulta datos sobre alguna tabla del esquema proporcionado retornar una query sintacticamente correcta usando oracleDB, Sino retornar ''."
      )
      .optional(),
    resp: z
      .string()
      .describe(
        "Es parte de la respuesta humana como humano que complementa la respuesta general del chat"
      )
      .optional(),
  });
  const PROMP = queryPromp + db_description;

  const prompt = [
    { role: "system", content: PROMP, type: "" },
    ...messages,
    { role: "user", content: query, type: "" },
  ];

  const formattedMessages: BaseMessageLike[] = prompt
    .filter((msg) => msg.content && msg.content.trim() !== "")
    .map((msg) => ({
      content: msg.content,
      role: msg.role,
    }));
  const structuredLlm = (llm as any).withStructuredOutput(queryOutput);
  //const structuredLlm = llm.withStructuredOutput(queryOutput);

  const result = await structuredLlm.invoke(formattedMessages);

  console.log("llm response", { result });
  let data = null;
  if (result?.query) {
    data = await queryOracleDB(result.query.replace(";", "")).catch((error) => {
      console.log(error);
      throw error;
    });
  }
  return {
    response: result?.resp,
    query: result?.query,
    data,
  };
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
