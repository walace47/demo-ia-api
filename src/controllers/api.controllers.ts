import { Request, Response } from "express";
import { file, db_description } from "../config/config.js";

export function getDatabaseDescription(req: Request, res: Response): void {
  res.status(200).send(db_description);
}

export function getJsonData(req: Request, res: Response): void {
  res.status(200).send(file);
}
