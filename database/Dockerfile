FROM postgres:16

# Expose PostgreSQL port
EXPOSE 5432

# Copy initialization SQL files
COPY init/ /docker-entrypoint-initdb.d/