# Usa Node.js 18 como base
FROM node:18

# Crea directorio de trabajo
WORKDIR /app

# Copia los archivos de dependencias
COPY package*.json ./

# Instala solo dependencias de producción
RUN npm install --production

# Copia el resto del proyecto
COPY . .

# Instala dependencias del sistema + descarga y descomprime Instant Client
RUN apt-get update && apt-get install -y libaio1 unzip curl && \
    curl -o /tmp/instantclient.zip https://download.oracle.com/otn_software/linux/instantclient/239000/instantclient-basic-linux.x64-23.9.0.25.07.zip && \
    unzip /tmp/instantclient.zip -d /opt/oracle && \
    rm /tmp/instantclient.zip && \
    ln -s /opt/oracle/instantclient_23_9 /opt/oracle/instantclient && \
    echo "/opt/oracle/instantclient" > /etc/ld.so.conf.d/oracle-instantclient.conf && \
    ldconfig

# Expone el puerto de tu app
EXPOSE 4000

# Comando de inicio
CMD ["node", "server.js"]
