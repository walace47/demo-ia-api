import { Request, Response } from "express";
//import { db_description } from "../config/config.js";

export function getDatabaseDescription(req: Request, res: Response): void {
  res.status(200).send("Hola mundo");
}
