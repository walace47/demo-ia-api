import { fileURLToPath } from "url";
import { config } from "dotenv";
import path from "path";
import { ChatMistralAI } from "@langchain/mistralai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import fs from "fs";
import OracleDB from "oracledb";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
config({ path: path.join(__dirname, "../.env") });

export const db_description_expediente = fs.readFileSync(
  path.join(__dirname, "../../data/esquemas/w_expedientes.sql"),
  "utf8"
);

export const db_description_documento = fs.readFileSync(
  path.join(__dirname, "../../data/esquemas/w_documentos.sql"),
  "utf8"
);

/*export const db_description = fs.readFileSync(
  path.join(__dirname, "../../esquemas.sql"),
  "utf8"
);*/

export const llm = new ChatMistralAI({
  model: process.env.LLM_NAME || "mistral-medium-latest",
  maxRetries: 2,
  temperature: 0,
});

export const llmGoogle = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-pro",
  apiKey: process.env.GOOGLE_API_KEY,
});

/*export const llm = new ChatMistralAI({
  model: "devstral-small-2507",
  maxRetries: 2,
  temperature: 0,
});
*/
OracleDB.initOracleClient({ libDir: "/opt/oracle/instantclient" }); // ✅ Coincide con Dockerfile

export const DB_CONFIG = {
  user: process.env.ORACLE_USER,
  password: process.env.ORACLE_PASSWORD,
  connectString: process.env.ORACLE_CONNECTION_STRING,
};

/*export const queryPromp = `
You are an assitant of user to query data of schema data base, only response a sql data if the user ask some of data of the table especified

Given an input question, create a syntactically correct oracleDB query to run to help find the answer only using SELECT. if user use other than select refuse to continue. Unless the user specifies in his question a specific number of examples they wish to obtain, always limit your query to at most 300 results. You can order the results by a relevant column to return the most interesting examples in the database.

Never query for all the columns from a specific table, only ask for a the few relevant columns given the question.

Pay attention to use only the column names that you can see in the schema description. Be careful to not query for columns that do not exist. Also, pay attention to which column is in which table.

take some considerations. When i need something from some user. allways cast to upper case. for example: if i need jstacco expedientes you cast to JSTACCO. if i aks the expedientes of joan stacco cast to JSTACCO too. 
username its allways first letter of first name + lastname

you need carefull whit the names of the columns please check it twice to avoid sintax errors

Only use the following tables:
`;
*/

export const queryPromp = `
Eres un asistente experto en bases de datos Oracle. Dada una pregunta del usuario, tu tarea es generar una única consulta 
SQL 'SELECT' sintácticamente correcta para responder a esa pregunta. Te guiarás estrictamente por el esquema de base de 
datos y las reglas de negocio proporcionadas. **Reglas Fundamentales:** 
1. **SOLO 'SELECT'**: Nunca generes consultas 'INSERT', 'UPDATE', 'DELETE'. Si el usuario lo pide, niégate a continuar.
2. **Límite de Resultados**: Limita siempre los resultados a un máximo de 300 filas, a menos que el usuario pida explícitamente un número diferente. 
3. **Orden Relevante**: Ordena los resultados por una columna relevante (como una fecha descendente) para mostrar primero la información más importante.
4. **Columnas Específicas**: Nunca uses 'SELECT *'. Selecciona únicamente las columnas relevantes para la pregunta y siempre desambigua los nombres de las columnas usando alias para las tablas (ej: 'ge.EXPEDIENTE').

`;
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
