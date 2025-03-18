import { ChatGroq } from "@langchain/groq";
import { pull } from "langchain/hub";
import { z } from "zod";
import { ChatPromptTemplate, PromptTemplate } from "@langchain/core/prompts";
import { InputStateAnnotation } from "States";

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
