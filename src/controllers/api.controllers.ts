import { Request, Response } from "express";
//import { db_description } from "../config/config.js";
import { getMessageById } from "../services/chatHistoryService.js";
import { queryOracleDB } from "../functions/QueryCreator.js";

export function getDatabaseDescription(req: Request, res: Response): void {
  res.status(200).send("Hola mundo");
}

/**
 * Controlador para exportar los resultados de una consulta a CSV
 * Recibe un ID de mensaje, obtiene el query asociado, remueve el LIMIT o FIRST xxx ROWS ONLY si existe,
 * ejecuta la consulta y genera un archivo CSV para descargar
 */
export async function exportQueryToCSV(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json({ error: "ID de consulta es requerido" });
      return;
    }

    // Obtener el mensaje de la base de datos
    const message = await getMessageById(id);

    if (!message) {
      res.status(404).json({ error: "Consulta no encontrada" });
      return;
    }

    if (!message.query) {
      res.status(400).json({ error: "La consulta no tiene un query asociado" });
      return;
    }

    // Remover LIMIT del query (case insensitive)
    let queryWithoutLimit = message.query.replace(/LIMIT\s+\d+/gi, "");

    // Remover FETCH FIRST xxx ROWS ONLY o FIRST xxx ROWS ONLY (case insensitive)
    queryWithoutLimit = queryWithoutLimit.replace(
      /FETCH\s+FIRST\s+\d+\s+ROWS?\s+ONLY/gi,
      ""
    );
    queryWithoutLimit = queryWithoutLimit.replace(
      /FIRST\s+\d+\s+ROWS?\s+ONLY/gi,
      ""
    );

    // Limpiar espacios múltiples y punto y coma al final
    queryWithoutLimit = queryWithoutLimit
      .trim()
      .replace(/\s+/g, " ")
      .replace(/;$/, "");

    // Ejecutar la consulta
    const data = await queryOracleDB(queryWithoutLimit);

    if (!data || data.length === 0) {
      res.status(404).json({ error: "No se encontraron resultados" });
      return;
    }

    // Generar CSV
    const csv = generateCSV(data);

    // Configurar headers para descarga
    const filename = `consulta_${id}_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", Buffer.byteLength(csv, "utf-8"));

    // Enviar el CSV
    res.status(200).send(csv);
  } catch (error) {
    console.error("Error exportando CSV:", error);
    res.status(500).json({
      error: "Error al exportar la consulta a CSV",
      message: error instanceof Error ? error.message : "Error desconocido",
    });
  }
}

/**
 * Genera un string CSV a partir de un array de objetos
 */
function generateCSV(data: any[]): string {
  if (data.length === 0) {
    return "";
  }

  // Obtener las claves (columnas) del primer objeto
  const headers = Object.keys(data[0]);

  // Crear la línea de encabezados
  const headerLine = headers.map((header) => escapeCSVValue(header)).join(",");

  // Crear las líneas de datos
  const dataLines = data.map((row) => {
    return headers.map((header) => escapeCSVValue(row[header])).join(",");
  });

  // Combinar todo
  return [headerLine, ...dataLines].join("\n");
}

/**
 * Escapa valores para CSV (maneja comillas, comas y saltos de línea)
 */
function escapeCSVValue(value: any): string {
  if (value === null || value === undefined) {
    return "";
  }

  const stringValue = String(value);

  // Si contiene comillas, comas o saltos de línea, envolver en comillas y escapar comillas internas
  if (
    stringValue.includes('"') ||
    stringValue.includes(",") ||
    stringValue.includes("\n") ||
    stringValue.includes("\r")
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}
