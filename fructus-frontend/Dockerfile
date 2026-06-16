# ── Stage 1: build ───────────────────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app

# Install pnpm (pinned version for reproducibility)
RUN npm install -g pnpm@9

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

COPY . .

# API URL for production build (nginx will proxy /api → backend)
ENV VITE_API_URL=""

# Increase Node.js heap size to prevent OOM during tsc + vite build
ENV NODE_OPTIONS="--max-old-space-size=1024"

RUN pnpm build

# ── Stage 2: serve via nginx ──────────────────────────────────────────────────
FROM nginx:alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
