import { Pool } from "pg";

export const pool = new Pool({
  user: "postgres",
  host: process.env.HOST_DB,
  database: process.env.NAME_DB,
  password: process.env.PASSWORD_DB,
  port: Number(process.env.PORT_DB),
});
