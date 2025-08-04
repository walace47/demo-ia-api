FROM node:22-slim

ENV PORT=3000

# Instalar dependencias del sistema
RUN apt-get update && \
    apt-get install -y libaio1 unzip curl && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Descargar e instalar Oracle Instant Client
RUN curl -o instantclient-basiclite.zip https://download.oracle.com/otn_software/linux/instantclient/instantclient-basiclite-linuxx64.zip && \
    unzip instantclient-basiclite.zip && \
    rm instantclient-basiclite.zip && \
    mkdir -p /opt/oracle && \
    mv instantclient_* /opt/oracle/instantclient && \
    ln -s /opt/oracle/instantclient /opt/oracle/instantclient_21_1 && \
    echo /opt/oracle/instantclient > /etc/ld.so.conf.d/oracle-instantclient.conf && \
    ldconfig

ENV LD_LIBRARY_PATH=/opt/oracle/instantclient

# Crear directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del código
COPY . .

EXPOSE ${PORT}

CMD ["npm", "start"]
