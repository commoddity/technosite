# ========================================
# Multi-Stage Dockerfile for Astro + Nginx
# ========================================
# Purpose: Build Astro static site and serve with Nginx
# Stage 1: Build Astro site (Node.js)
# Stage 2: Serve static files (Nginx)
#
# Build argument: BUILD_ENV (development|production)
#   - Development: Minimal packages
#   - Production: Includes apache2-utils (htpasswd) and fail2ban

# ========================================
# Stage 1: Build Astro Static Site
# ========================================
FROM node:25-alpine AS build

WORKDIR /app

# Copy dependency files first (better layer caching)
# If package.json doesn't change, Docker reuses cached layers
COPY package.json yarn.lock .yarnrc.yml ./

# Install dependencies
# --immutable: Fail if yarn.lock changes (ensures reproducible builds)
# Use bundled Yarn (zero-install) - .yarnrc.yml specifies yarnPath
# The yarn command automatically uses the version specified in .yarnrc.yml
# No corepack needed since Yarn is bundled in the repository
RUN yarn install --immutable

# Copy source files to build
# These change more frequently, so they're in separate layers
COPY astro.config.mjs ./
COPY tsconfig.json ./
COPY src/ ./src/
COPY public/ ./public/

# Build Astro static site (outputs to dist/)
# Disable Astro telemetry for privacy
ENV ASTRO_TELEMETRY_DISABLED=1
RUN yarn build

# ========================================
# Stage 2: Nginx Web Server
# ========================================
FROM nginx:stable-alpine

# Build argument to determine if production packages are needed
# Passed from docker-compose.yml: args: BUILD_ENV: development|production
ARG BUILD_ENV=development

# Install production-only packages (only if BUILD_ENV=production)
# - apache2-utils: Provides htpasswd for basic authentication
# - fail2ban: Brute force protection (bans IPs after failed attempts)
RUN if [ "$BUILD_ENV" = "production" ]; then \
        apk add --no-cache apache2-utils fail2ban; \
    fi

# Remove default nginx static assets (we'll serve our own)
RUN rm -rf /usr/share/nginx/html/*

# Copy built static site from build stage
# This is the output of 'yarn build' (Astro generates static HTML/CSS/JS)
COPY --from=build /app/dist /usr/share/nginx/html

# Create directory for authentication files
# Entrypoint script will generate auth config here
RUN mkdir -p /etc/nginx/auth

# Expose HTTP and HTTPS ports
# HTTP (80): Development and production (production redirects to HTTPS)
# HTTPS (443): Production only (SSL certificates managed by certbot/ingress)
EXPOSE 80 443

# Entrypoint script is mounted from docker-compose.yml
# Handles: auth config generation, env variable substitution, nginx config validation
ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]

