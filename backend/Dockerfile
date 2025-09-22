FROM node:18-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
COPY start.sh .
RUN chmod +x start.sh
CMD ["./start.sh"]
