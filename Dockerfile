# Multi-service Dockerfile running backend, frontend, and PostgreSQL in a single container

FROM node:18-bullseye AS builder

WORKDIR /app

COPY package*.json ./
COPY apps/backend/package*.json apps/backend/
COPY apps/frontend/package*.json apps/frontend/

RUN npm install --workspaces --include-workspace-root

COPY . .

RUN npm run build:backend
RUN npm run build:frontend

RUN mkdir -p /build/backend && \
    cp -R apps/backend/dist /build/backend/dist && \
    cp -R apps/backend/node_modules /build/backend/node_modules && \
    cp -R apps/backend/prisma /build/backend/prisma && \
    cp apps/backend/package*.json /build/backend/ && \
    if [ -d apps/backend/uploads ]; then cp -R apps/backend/uploads /build/backend/uploads; fi && \
    if [ -d apps/backend/templates ]; then cp -R apps/backend/templates /build/backend/templates; fi && \
    mkdir -p /build/frontend && \
    cp -R apps/frontend/.next/standalone /build/frontend/standalone && \
    mkdir -p /build/frontend/.next && \
    cp -R apps/frontend/.next/static /build/frontend/.next/static && \
    if [ -d apps/frontend/public ]; then cp -R apps/frontend/public /build/frontend/public; fi

FROM debian:12 AS runtime

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl gnupg2 ca-certificates lsb-release \
    postgresql postgresql-contrib \
    supervisor \
    && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get update && apt-get install -y --no-install-recommends nodejs && \
    rm -rf /var/lib/apt/lists/*

ENV POSTGRES_USER=invoiceuser \
    POSTGRES_PASSWORD=invoicepass \
    POSTGRES_DB=invoice_db \
    DATABASE_URL=postgresql://invoiceuser:invoicepass@localhost:5432/invoice_db \
    PORT=12001 \
    FRONTEND_PORT=12000 \
    NEXT_PUBLIC_API_URL=http://localhost:12001 \
    NODE_ENV=production \
    TZ=Asia/Kolkata

WORKDIR /srv

COPY --from=builder /build/backend /srv/backend
COPY --from=builder /build/frontend /srv/frontend
COPY ./docker/start-all.sh /usr/local/bin/start-all.sh

RUN chmod +x /usr/local/bin/start-all.sh && \
    mkdir -p /var/lib/postgresql/data && \
    chown -R postgres:postgres /var/lib/postgresql

EXPOSE 12000 12001 5432

ENTRYPOINT ["/usr/local/bin/start-all.sh"]
