# Usa la imagen oficial de Node.js como base
FROM node:23-slim

ENV PORT=3000
ENV TCP_PORT=9000

# Instalar dependencias del sistema requeridas por Oracle Instant Client
RUN apt-get update && \
    apt-get install -y libaio1 unzip curl redis-server && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*


# Descargar e instalar Oracle Instant Client
RUN curl -o instantclient-basiclite.zip https://download.oracle.com/otn_software/linux/instantclient/instantclient-basiclite-linuxx64.zip && \
    unzip instantclient-basiclite.zip && \
    rm instantclient-basiclite.zip && \
    mv instantclient* /usr/lib/oracle && \
    ln -s /usr/lib/oracle/libclntsh.so.21.1 /usr/lib/libclntsh.so && \
    echo /usr/lib/oracle > /etc/ld.so.conf.d/oracle.conf && ldconfig


# Establece el directorio de trabajo en el contenedor
WORKDIR /app

# Copia los archivos de package.json y package-lock.json
COPY package*.json ./

# Instala las dependencias
RUN npm install

# Copia el resto de los archivos del proyecto al contenedor
COPY . .

# Expone el puerto
EXPOSE ${TCP_PORT}

# Comando para ejecutar la aplicación
CMD ["npm", "start"]