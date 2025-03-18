# Usa la imagen oficial de Node.js como base
FROM node:22-slim

ENV PORT=3000

# Descargar e instalar Oracle Instant Client

# Establece el directorio de trabajo en el contenedor
WORKDIR /app

# Copia los archivos de package.json y package-lock.json
COPY package*.json ./

# Instala las dependencias
RUN npm install

# Copia el resto de los archivos del proyecto al contenedor
COPY . .

# Expone el puerto
EXPOSE ${PORT}

# Comando para ejecutar la aplicación
CMD ["npm", "start"]