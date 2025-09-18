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

# Copia el Instant Client predescargado
COPY instantclient-basic-linux.x64-23.9.0.25.07.zip /tmp/

# Instala dependencias del sistema + descomprime Instant Client
RUN apt-get update && apt-get install -y libaio1 unzip && \
    unzip /tmp/instantclient-basic-linux.x64-23.9.0.25.07.zip -d /opt/oracle && \
    rm /tmp/instantclient-basic-linux.x64-23.9.0.25.07.zip && \
    ln -s /opt/oracle/instantclient_23_9 /opt/oracle/instantclient && \
    echo "/opt/oracle/instantclient" > /etc/ld.so.conf.d/oracle-instantclient.conf && \
    ldconfig

# Expone el puerto de tu app
EXPOSE 4000

# Comando de inicio
CMD ["node", "server.js"]
