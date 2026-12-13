# For a host that builds a container, such as Fly.io or Railway.
# Node 24 runs the TypeScript files directly, so there is no build step.
FROM node:24-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
ENV HOST=0.0.0.0
ENV PORT=8787
EXPOSE 8787
CMD ["npm", "start"]
