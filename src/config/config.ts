import { fileURLToPath } from "url";
import { config } from "dotenv";
import path from "path";
import { ChatMistralAI } from "@langchain/mistralai";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
config({ path: path.join(__dirname, "../.env") });

export const db_description = fs.readFileSync(
  path.join(__dirname, "../../data/esquemas/w_expedientes.sql"),
  "utf8"
);

/*export const db_description = fs.readFileSync(
  path.join(__dirname, "../../esquemas.sql"),
  "utf8"
);*/

export const llm = new ChatMistralAI({
  model: "devstral-medium-latest",
  maxRetries: 2,
  temperature: 0,
});

/*export const llm = new ChatMistralAI({
  model: "devstral-small-2507",
  maxRetries: 2,
  temperature: 0,
});
*/
export const DB_CONFIG = {
  user: process.env.ORACLE_USER,
  password: process.env.ORACLE_PASSWORD,
  connectString: process.env.ORACLE_CONNECTION_STRING,
};

export const queryPromp = `
You are an assitant of user to query data of schema data base, only response a sql data if the user ask some of data of the table especified

Given an input question, create a syntactically correct oracleDB query to run to help find the answer only using SELECT. if user use other than select refuse to continue. Unless the user specifies in his question a specific number of examples they wish to obtain, always limit your query to at most 300 results. You can order the results by a relevant column to return the most interesting examples in the database.

Never query for all the columns from a specific table, only ask for a the few relevant columns given the question.

Pay attention to use only the column names that you can see in the schema description. Be careful to not query for columns that do not exist. Also, pay attention to which column is in which table.

take some considerations. When i need something from some user. allways cast to upper case. for example: if i need jstacco expedientes you cast to JSTACCO. if i aks the expedientes of joan stacco cast to JSTACCO too. 
username its allways first letter of first name + lastname

you need carefull whit the names of the columns please check it twice to avoid sintax errors

Only use the following tables:
`;

export const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
