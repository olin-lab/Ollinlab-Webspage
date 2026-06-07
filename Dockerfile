FROM node:20-slim AS base
WORKDIR /app
COPY package*.json ./

FROM base AS prod-deps
COPY package*.json ./
RUN npm install --omit=dev --no-audit --force

FROM base AS build
COPY package*.json ./
RUN npm install --no-audit --force
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=prod-deps /app/node_modules /app/node_modules
COPY --from=build /app/.next /app/.next
COPY --from=build /app/public /app/public
COPY --from=build /app/package.json /app/package.json
COPY --from=build /app/next.config.ts /app/next.config.ts

USER nextjs

EXPOSE 8080

ENV PORT=8080
ENV HOSTNAME="0.0.0.0"

# RECEIPTS_API_URL is set at runtime via Cloud Run env vars (not baked into build)
CMD ["node", "node_modules/.bin/next", "start"]
