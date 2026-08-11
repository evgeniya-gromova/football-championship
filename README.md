# Pitchboard — Football Championship

Full-stack application for managing a football championship.

## Requirements

You only need:

* Docker Desktop with Docker Compose
* Git

Java, Maven, Node.js and PostgreSQL are **not required** on the host machine.

## Run

Clone the repository and run:

```bash
git clone <repository-url>
cd <project-directory>
docker compose up --build
```

After the containers start, open:

* Application: http://localhost:4201
* Admin panel: http://localhost:4201/admin
* REST API: http://localhost:8081/api
* Health check: http://localhost:8081/api/health

The application starts with demo data automatically.

## Reset Demo Data

To completely reset the local database and reload the demo data:

```bash
docker compose down -v
docker compose up --build
```

> `docker compose down -v` removes the PostgreSQL Docker volume and all local data.
