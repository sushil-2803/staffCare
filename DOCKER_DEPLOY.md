# Docker Hub Publish And Server Deploy

## Publish Multi-Arch Images

Raspberry Pi needs `linux/arm64` images. Build and push both AMD64 and ARM64 from your development machine:

```bash
docker buildx create --use --name staffcare-builder
docker buildx build --platform linux/amd64,linux/arm64 -t flyingphoenix/staffcare-server:latest --push ./server
docker buildx build --platform linux/amd64,linux/arm64 -t flyingphoenix/staffcare-frontend:latest --build-arg VITE_API_URL=https://staffcareapi.sushildubey.cloud/api --push ./frontend
```

If the builder already exists, use:

```bash
docker buildx use staffcare-builder
```

## Deploy On Server

Copy only these files to the server:

```text
docker-compose.hub.yml
.env
```

Then run:

```bash
docker compose -f docker-compose.hub.yml pull
docker compose -f docker-compose.hub.yml up -d
```

`docker-compose.hub.yml` is deploy-only and does not need frontend or server source folders on the server.
