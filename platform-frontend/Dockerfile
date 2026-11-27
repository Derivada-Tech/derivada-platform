# syntax=docker/dockerfile:1

ARG NODE_VERSION=22-alpine

############################
# Stage 1 — install deps
############################
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
# Use the pnpm version pinned by corepack (lockfile is pnpm v9).
RUN corepack enable && corepack prepare pnpm@9 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

############################
# Stage 2 — build the app
############################
FROM node:${NODE_VERSION} AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9 --activate

# Build-time configuration: NEXT_PUBLIC_API_URL is inlined into the client
# bundle (axios base URL). Set it to the backend the BROWSER should call,
# e.g. http://localhost:8080 locally or the API service for the deploy.
ARG NEXT_PUBLIC_API_URL=http://api:8080
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm run build

############################
# Stage 3 — runtime
############################
FROM node:${NODE_VERSION} AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Run as an unprivileged user.
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

# Next.js "standalone" output: a minimal server plus only the deps it needs.
COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
