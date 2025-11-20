FROM node:24-alpine AS build

WORKDIR /app

# Copy package.json, yarn.lock, and yarn config for better layer caching
COPY package.json yarn.lock .yarnrc.yml ./

# Install dependencies
RUN corepack enable && corepack prepare yarn@stable --activate
RUN yarn install --immutable

# Copy source files to build
COPY astro.config.mjs ./
COPY tsconfig.json ./
COPY src/ ./src/
COPY public/ ./public/

# Build Astro static site (outputs to dist/)
# Disable Astro telemetry
ENV ASTRO_TELEMETRY_DISABLED=1
RUN yarn build

# Production stage: Nginx
FROM nginx:stable-alpine

# Build argument to determine if production packages are needed
ARG BUILD_ENV=development

# Install production-only packages (apache2-utils for htpasswd, fail2ban)
RUN if [ "$BUILD_ENV" = "production" ]; then \
        apk add --no-cache apache2-utils fail2ban; \
    fi

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built static site from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Create directory for auth files
RUN mkdir -p /etc/nginx/auth

# Expose HTTP and HTTPS ports
EXPOSE 80 443

# Entrypoint will be mounted from docker-compose
ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]

