#!/bin/bash
# Install all dependencies for Astro + Directus template on Ubuntu
# This script detects Ubuntu version and installs: Node.js, Yarn 4, Docker, Docker Compose

set -e

echo "🚀 Astro + Directus Template - Ubuntu Dependency Installer"
echo "============================================"
echo ""

# Detect Ubuntu version
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
    VER=$VERSION_ID
    echo "✅ Detected: $OS $VER"
else
    echo "❌ Cannot detect OS version. This script requires Ubuntu."
    exit 1
fi

if [ "$OS" != "ubuntu" ]; then
    echo "❌ This script is designed for Ubuntu. Detected: $OS"
    exit 1
fi

# Update package list
echo ""
echo "📦 Updating package list..."
sudo apt-get update -qq

# Install basic dependencies
echo "📦 Installing basic system dependencies..."
sudo apt-get install -y \
    curl \
    wget \
    git \
    ca-certificates \
    gnupg \
    lsb-release \
    build-essential \
    libnspr4 \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libdbus-1-3 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpango-1.0-0 \
    libcairo2

# Install Node.js 24
echo ""
echo "📦 Installing Node.js 24..."
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -ge 24 ]; then
        echo "✅ Node.js $(node --version) already installed"
    else
        echo "⚠️  Node.js $NODE_VERSION found, but we need 24. Upgrading..."
    fi
else
    echo "📥 Installing Node.js 24 from NodeSource..."
fi

# Add NodeSource repository for Node.js 24
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify Node.js installation
NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
echo "✅ Node.js: $NODE_VERSION"
echo "✅ npm: $NPM_VERSION"

# Enable Corepack (provides Yarn)
echo ""
echo "📦 Setting up Yarn via Corepack..."
sudo corepack enable
corepack prepare yarn@stable --activate

# Verify Yarn installation
YARN_VERSION=$(yarn --version)
echo "✅ Yarn: $YARN_VERSION"

# Install Docker
echo ""
echo "🐳 Installing Docker..."
if command -v docker >/dev/null 2>&1; then
    DOCKER_VERSION=$(docker --version)
    echo "✅ Docker already installed: $DOCKER_VERSION"
else
    echo "📥 Installing Docker..."
    
    # Add Docker's official GPG key
    sudo install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    sudo chmod a+r /etc/apt/keyrings/docker.gpg
    
    # Add Docker repository
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
      sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    
    sudo apt-get update -qq
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    
    # Add current user to docker group (requires logout/login or newgrp)
    sudo usermod -aG docker $USER
    echo "✅ Docker installed. Note: You may need to log out and back in for docker group to take effect."
fi

# Verify Docker installation
DOCKER_VERSION=$(docker --version)
DOCKER_COMPOSE_VERSION=$(docker compose version)
echo "✅ Docker: $DOCKER_VERSION"
echo "✅ Docker Compose: $DOCKER_COMPOSE_VERSION"

# Summary
echo ""
echo "============================================"
echo "✅ Installation Complete!"
echo "============================================"
echo ""
echo "📋 Installed versions:"
echo "   Node.js: $(node --version)"
echo "   npm: $(npm --version)"
echo "   Yarn: $(yarn --version)"
echo "   Docker: $(docker --version)"
echo "   Docker Compose: $(docker compose version)"
echo ""
echo "📝 Next steps:"
echo "   1. If Docker was just installed, log out and back in (or run: newgrp docker)"
echo "   2. Test Docker: docker run hello-world"
    echo "   3. Navigate to your project directory"
echo "   4. Install project dependencies: yarn install --immutable"
echo "   5. Setup database: yarn setup:db"
echo "   6. Generate environment: yarn prod:env"
echo ""

