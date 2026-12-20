FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f

LABEL org.opencontainers.image.source="https://github.com/jjingofarouk/opicalc-mcp" \
      org.opencontainers.image.description="OpiCalc MCP server for clinical reference API access" \
      org.opencontainers.image.licenses="MIT"

WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src

ENV NODE_ENV=production
USER node
ENTRYPOINT ["node", "/app/bin/opicalc-mcp.mjs"]
