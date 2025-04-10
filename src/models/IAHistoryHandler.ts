import {
  END,
  MemorySaver,
  MessagesAnnotation,
  START,
  StateGraph,
  Messages,
} from "@langchain/langgraph";
import { BaseMessage } from "@langchain/core/messages";
import { ChatGroq } from "@langchain/groq";
import { pull } from "langchain/hub";
import { z } from "zod";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { db_description, queryPromp } from "config";

export interface IAHistoryMessage {
  role: string;
  content: string;
}

export class IAHistory {
  private app;
  constructor(llmGroq: ChatGroq, db_description: string) {
    // Define a new graph

    const workflow = new StateGraph(MessagesAnnotation)
      .addNode("model", llmGroq)
      .addEdge(START, "model")
      .addEdge("model", END);

    // Add memory
    const memory = new MemorySaver();
    this.app = workflow.compile({ checkpointer: memory });
  }

  async createRoom(room: string) {
    const PROMP = queryPromp + db_description;
    this.sendMessage(room, { role: "system", content: PROMP });
  }

  async sendMessage(room: string, message: IAHistoryMessage) {
    const input = [{ ...message }];
    const queryOutput = z.object({
      query: z.string().describe("Syntactically valid SQL query."),
    });
    // const structuredLlm = this.app.withStructuredOutput(queryOutput);
    const output = await this.app.invoke(
      { messages: input },
      { configurable: { thread_id: room } }
    );
    console.log(output.messages);
    return output.messages[output.messages.length - 1];
  }
}
