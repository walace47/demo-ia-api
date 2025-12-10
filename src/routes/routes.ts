import { Express, Request, Response } from "express";
import {
  getDatabaseDescription,
  exportQueryToCSV,
} from "../controllers/api.controllers.js";

export function setupRoutes(app: Express): void {
  app.get("/", (req: Request, res: Response) => {
    res.json("Hello World");
  });
  app.get("/SQL", getDatabaseDescription);
  app.get("/export-csv/:id", exportQueryToCSV);
}
