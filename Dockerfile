FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY server/package*.json server/
RUN cd server && npm ci
COPY server server
COPY web/package.json web/
COPY web/src/lib web/src/lib
COPY web/data web/data
COPY site site
RUN cd server && npx prisma generate
WORKDIR /app/server
USER node
EXPOSE 8787
CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.ts"]
