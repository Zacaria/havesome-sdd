# Throwaway container for an approach's `setup` command (see sdd.approaches.run_setup):
# git, node/npx and python come with node:22-bookworm, uv/uvx from the pinned uv image.
FROM node:22-bookworm
COPY --from=ghcr.io/astral-sh/uv:0.9.18 /uv /uvx /usr/local/bin/
