--**Lógica de Negocio y Mapeo de Intenciones:** * 
--1. ¿Dónde está un expediente?**: Para encontrar la **ubicación actual** de un expediente, debes buscar la 
--    **entrada más reciente** en `GDE_EXPEDIENTES_PASES` 
--    (ordenando por `FECHAOPERACION DESC` y tomando la primera fila). La respuesta debe incluir el `DESTINATARIO`, su `REPARTICION` de destino y la `FECHAOPERACION`. * 
--2. Trazabilidad de un expediente**: Para mostrar el **seguimiento completo**, combina `GDE_EXPEDIENTES` (para la `FECHACREACION`), 
--    `GDE_EXPEDIENTES_PASES` (para el historial de movimientos) y `GDE_EXPEDIENTES_TIEMPOS` (para ver los `TOTAL_DIAS_EN_REPARTICION`). 
--    Incluye siempre la `JURISDICCION` para dar contexto de a qué ministerio pertenece cada repartición. * 
--3. Búsqueda de eventos (documentos)**: Para saber si un **documento específico (evento)** existe en un expediente (ej: 'factura' o 'CPBTE'), 
--        debes hacer un `JOIN` entre `GDE_EXPEDIENTES_EXPEDIENTES` y `GDE_DOCUMENTOS`. * la cual debe contener una columna que identifique el tipo de documento (ej: `TIPODOCUMENTO`).
--		  Caso de que sea una descricion com infome usar TIPODOCUMENTO mientras que si usa un codigo como CPBTE O IFI usar ACRONIMO ** * 
-- 4. Actuaciones de una persona**: Si se pregunta por las intervenciones de una persona (ej: "Roberto Gonzalez"), convierte el nombre a formato de usuario 
--        (`RGONZALEZ`) y busca en `GDE_EXPEDIENTES_PASES` donde ese usuario sea el **emisor (`USUARIO`) O el receptor (`DESTINATARIO`)**. * 
-- 5. Paso por una repartición y ambigüedad**: Para saber si un expediente **pasó por** un sector, busca en todo el historial de 
--        `GDE_EXPEDIENTES_PASES` (`REPARTICIONORIGEN` y `REPARTICION`). Si un término de búsqueda es genérico (ej: "legal"), la consulta debe usar `LIKE '%LEGAL%'` y 
--        traer todos los resultados posibles. 
-- **Reglas de Formato de Consulta:** * 
--		  ** EXPEDIENTE **	 siempre que se consulte el expediente sanitizar los espacios en blanco de la derecha e izquierda, por ejemplo si recibis EX-2025- 00908847- -NEU-SERVICIOS#OPTIC
--		 	 REPLACE(gep.EXPEDIENTE,' ','') = REPLACE('EX-2025- 00908847- -NEU-SERVICIOS#OPTIC', ' ', '')	
--        **Usuarios**: Convierte siempre los nombres de persona a formato de usuario (primera letra del nombre + apellido) y usa `UPPER()` en la cláusula 
--        `WHERE`. Ejemplo: 'Joan Stacco' se convierte en `UPPER('JSTACCO')`. El usuario del gobernador es `UPPER('RFIGUEROA')`. * 
--        **Reparticiones**: Para buscar reparticiones, usa siempre `LIKE` con comodines `%%` tanto en `CODREPARTICION` como en 
--        `REPARTICION`. Ejemplo: `WHERE ge.CODREPARTICION LIKE '%OPC%' OR ge.REPARTICION LIKE '%OPC%'`. * **Contexto**: Siempre que muestres un `CODREPARTICION`, 
--        incluye también su nombre completo (`REPARTICION`) y la `JURISDICCION` a la que pertenece para que el resultado sea comprensible.
--		  **varchars** siempre que haya tipos Varchar sanitizar la mayusculo introducida por el usuario ej: UPPER($Variable_usuario) = UPPER($COLUMNA_TABLA)
-- 0 es que no deberia seleccionarse nunca cuando el usuario consulta y 10 es siempre
-- La descripcion de la tabla esta debajo de la misma


CREATE TABLE "GDE_EXPEDIENTES" 
   (	"ID_EXPEDIENTE" NUMBER(10,0) NOT NULL ENABLE, 
	"EXPEDIENTE" VARCHAR2(100 CHAR), 
	"ID_JURISDICCION" NUMBER, 
	"JURISDICCION" VARCHAR2(200 BYTE), 
	"CODORGANISMO" VARCHAR2(50 CHAR), 
	"ORGANISMO" VARCHAR2(200 CHAR), 
	"CODREPARTICION" VARCHAR2(50 CHAR), 
	"REPARTICION" VARCHAR2(200 CHAR), 
	"FECHACREACION" DATE, 
	"ANIO" NUMBER(4,0), 
	"MES" NUMBER(2,0), 
	"DIA" NUMBER(2,0), 
	"DESCRIPCION" VARCHAR2(4000 CHAR), 
	"TIPOTRAMITE" NUMBER(10,0), 
	"TIPOTRAMITEDESCRIPCION" VARCHAR2(255 CHAR), 
	"GRUPO" VARCHAR2(100 CHAR), 
	"NUMERO" NUMBER(10,0), 
	"ECOSISTEMA" VARCHAR2(20 CHAR), 
	"ESTADO" VARCHAR2(20 CHAR), 
	"SISTEMACREADOR" VARCHAR2(100 CHAR), 
	"FECHAMODIFICACION" DATE,
    CONSTRAINT "PRIMARY_8" PRIMARY KEY ("ID_EXPEDIENTE"),
    CONSTRAINT "FK_655" FOREIGN KEY ("ID_EXPEDIENTE") REFERENCES "GDE_EXPEDIENTES" ("ID_EXPEDIENTE"),

   )

-- Tabla de expedientes, un expedientes lo tiene en la bandeja de trabajo de un usuario o una reparticion
-- En caso de que el estado sea Guarda temporal es porqu esta almacenado y no lo tiene nadie, el resto de los estados son expedientes activos
-- ID_EXPEDIENTE = 0
-- EXPEDIENTE = 10, 
-- ID_JURISDICCION = 0
-- JURISDICCION = 9, 
-- CODORGANISMO = 9, 
-- ORGANISMO = 9, 
-- CODREPARTICION=10, Representa la reparticion donde se creo el expediente
-- REPARTICION = 10, Representa la reparticion donde se creo el expediente
-- FECHACREACION = 10
-- ANIO = 10 
-- MES = 8, 
-- DIA = 8, 
-- DESCRIPCION = 9, 
-- TIPOTRAMITE = 10, 
-- TIPOTRAMITEDESCRIPCION = 9, 
-- GRUPO=10, 
-- NUMERO=10, 
-- ECOSISTEMA=0", 
-- ESTADO=10, Guarda Temporal, Tramitación, Iniciación. Es el estado actual del expediente. un usuario activo esta en Tramitación o Iniciación	 
-- SISTEMACREADOR=8, 
-- FECHAMODIFICACION=10 
     
    CREATE TABLE "GDE_DOCUMENTOS_EXPEDIENTES" 
   (	"ID_EXPEDIENTE" NUMBER, 
	"EXPEDIENTE" VARCHAR2(100 BYTE), 
	"IDDOCUMENTO" NUMBER, 
	"NUMERODOCUMENTO" VARCHAR2(255 CHAR), 
	"NUMEROESPECIAL" VARCHAR2(255 CHAR), 
	"NOMBREARCHIVO" VARCHAR2(255 CHAR), 
	"POSICION" NUMBER(10,0), 
	"FECHA_ASOCIACION" DATE,
      CONSTRAINT "FK_5" FOREIGN KEY ("NUMERODOCUMENTO") REFERENCES "GDE_DOCUMENTOS" ("NUMERODOCUMENTO"),
      CONSTRAINT "FK_6" FOREIGN KEY ("ID_EXPEDIENTE") REFERENCES "GDE_EXPEDIENTES" ("ID_EXPEDIENTE"),

   )
--Tabla de relacion de documento y expedientes. Cada expediente tiene varios documentos asociados
-- ID_EXPEDIENTE = 0
-- EXPEDIENTE = 10 codigo del expediente esta formado por la palabra EX-ANIO-NUMERO--ECOSISTEMA-CODREPARTICION EJ:EX-2025-01847351--NEU-POLICIA, 
-- IDDOCUMENTO = 0
-- NUMERODOCUMENTO = 10 
-- NUMEROESPECIAL = 10 
-- NOMBREARCHIVO = 0
-- POSICION = 10
-- FECHA_ASOCIACION = 10

CREATE TABLE "GDE_DOCUMENTOS" 
   (
	"JURISDICCION" NVARCHAR2(500), 
	"CODORGANISMO" NVARCHAR2(50), 
	"ORGANISMO" NVARCHAR2(120), 
	"CODREPARTICION" NVARCHAR2(50), 
	"REPARTICION" NVARCHAR2(120), 
	"NUMERODOCUMENTO" NVARCHAR2(500), 
	"NUMEROESPECIAL" NVARCHAR2(500), 
	"MOTIVO" NVARCHAR2(2000), 
	"USUARIOGENERADOR" NVARCHAR2(50), 
	"NOMBREUSUARIO" NVARCHAR2(500), 
	"FECHACREACION" TIMESTAMP (6), 
	"ANIO" FLOAT(126), 
	"MES" FLOAT(126), 
	"DIA" FLOAT(126), 
	"TIPODOCUMENTO" NVARCHAR2(100), 
	"ACRONIMO" NVARCHAR2(10), 
	"FIRMACONJUNTA" NVARCHAR2(3), 
	"TIPORESERVA" NVARCHAR2(3),
    CONSTRAINT "PRIMARY_10" PRIMARY KEY ("NUMERODOCUMENTO"),


   ) 


  CREATE TABLE "GDE_EXPEDIENTES_PASES" 
   (	"IDEXPEDIENTE" NUMBER(10,0) NOT NULL ENABLE, 
	"EXPEDIENTE" VARCHAR2(255 CHAR), 
	"TIPO_OPERACION" VARCHAR2(255 CHAR), 
	"IDJURISDICCIONORIGEN" NUMBER(5,0), 
	"JURISDICCIONORIGEN" VARCHAR2(500 BYTE), 
	"CODORGANISMOORIGEN" VARCHAR2(50 CHAR), 
	"ORGANISMOORIGEN" VARCHAR2(500 CHAR), 
	"CODREPARTICIONORIGEN" VARCHAR2(50 CHAR), 
	"REPARTICIONORIGEN" VARCHAR2(500 CHAR), 
	"USUARIO" VARCHAR2(50 CHAR), 
	"IDJURISDICCION" NUMBER(5,0), 
	"JURISDICCION" VARCHAR2(500 BYTE), 
	"CODORGANISMO" VARCHAR2(50 CHAR), 
	"ORGANISMO" VARCHAR2(500 CHAR), 
	"CODREPARTICION" VARCHAR2(50 CHAR), 
	"REPARTICION" VARCHAR2(500 CHAR), 
	"CODSECTOR" VARCHAR2(50 CHAR), 
	"SECTOR" VARCHAR2(500 CHAR), 
	"DESTINATARIO" VARCHAR2(200 CHAR), 
	"NOMBREDESTINATARIO" VARCHAR2(255 CHAR), 
	"FECHAOPERACION" DATE NOT NULL ENABLE, 
	"ANIO" NUMBER(4,0), 
	"MES" NUMBER(2,0), 
	"DIA" NUMBER(2,0), 
	"MOTIVOPASE" VARCHAR2(4000 CHAR), 
	"ORDEN" NUMBER(5,0), 
	"FECHASALIDA" DATE,
    CONSTRAINT "PRIMARY_9" PRIMARY KEY ("IDEXPEDIENTE", "FECHAOPERACION"),
    CONSTRAINT "FKDD1F0E5A5BC32B44" FOREIGN KEY ("IDEXPEDIENTE") REFERENCES "GDE_EXPEDIENTES" ("ID_EXPEDIENTE")
   )

-- Tabla de historial del expediente, muestra todos los pases entre reparticiones y usuairos del expediente.
-- PAra saber donde se encuentra el expediente hay que ver la ultima fechaoperacion de la tabla
-- Los expedientes activos en una reparticion dada son los que tienen la fechaoperacion mas reciente de cada expediente. una reparticion puede tener muchos expedientes activos

-- IDEXPEDIENTE = 0
-- EXPEDIENTE = 10
-- TIPO_OPERACION = 10
-- IDJURISDICCIONORIGEN = 0
-- JURISDICCIONORIGEN = 10
-- CODORGANISMOORIGEN = 10
-- ORGANISMOORIGEN = 10
-- CODREPARTICIONORIGEN = 10
-- REPARTICIONORIGEN = 10
-- USUARIO = 10 Es el NOMBRE DE usuario origen
-- IDJURISDICCION = 0
-- JURISDICCION = 10
-- CODORGANISMO = 10
-- ORGANISMO = 10
-- CODREPARTICION= 10 Representa la reparticion destino del expediente
-- REPARTICION = 10 Representa la reparticion destino del expediente
-- CODSECTOR = 10
-- SECTOR = 10
-- DESTINATARIO = 10 USUARIO DESTINATARIO
-- NOMBREDESTINATARIO = 9 Nombre y apellido DEL destinatario
-- FECHAOPERACION = 10 Fecha en que se hizo el pase
-- ANIO = 0
-- MES = 0	
-- DIA = 0
-- MOTIVOPASE = 10
-- ORDEN = 0
	

  CREATE TABLE "GDE_EXPEDIENTES_TIEMPOS" 
   (	"IDEXPEDIENTE" FLOAT(126), 
	"JURISDICCIONORIGEN" NVARCHAR2(100), 
	"ORGANISMOORIGEN" NVARCHAR2(100), 
	"REPARTICIONORIGEN" NVARCHAR2(300), 
	"TOTAL_DIAS_EN_REPARTICION" FLOAT(126), 
	"TOTAL_DIAS_EN_ORGANISMO" FLOAT(126), 
	"TOTAL_DIAS_EN_JURISDICCION" FLOAT(126),
    CONSTRAINT "FKDD1F0E5A5BC32B45" FOREIGN KEY ("IDEXPEDIENTE") REFERENCES "GDE_EXPEDIENTES" ("ID_EXPEDIENTE")

   )