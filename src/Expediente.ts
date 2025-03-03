class Expediente {
  fechaCreacion: Date;
  referencia: string;
  anioDoc: number;
  nroSade: string;
  tipoDocAcr: string;
  esSecreto: string;
  tipoDocNombre: string;
  usuarioGenerador: string;
  reparticionGenerador: string;
  actuacionAcr: string;
  id: number;
  version: string;

  constructor(data: any) {
    this.fechaCreacion = new Date(data.fecha_creacion);
    this.referencia = data.referencia;
    this.anioDoc = data.anio_doc;
    this.nroSade = data.nro_sade;
    this.tipoDocAcr = data.tipo_doc_acr;
    this.esSecreto = data.es_secreto;
    this.tipoDocNombre = data.tipo_doc_nombre;
    this.usuarioGenerador = data.usuario_generador;
    this.reparticionGenerador = data.reparticion_generador;
    this.actuacionAcr = data.actuacion_acr;
    this.id = data.id;
    this.version = data._version_;
  }

  static fromJsonArray(jsonArray: any[]): Expediente[] {
    return jsonArray.map((item) => new Expediente(item));
  }
}
