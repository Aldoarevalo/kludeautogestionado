FROM node:20-alpine

WORKDIR /app

# Copia la carpeta compilada de playground/dist
COPY playground/dist ./dist

RUN npm install -g serve

EXPOSE 9200

CMD ["serve", "-s", "dist", "-l", "9200"]
