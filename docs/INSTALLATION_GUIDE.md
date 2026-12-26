# Installation Guide (macOS)

## 1. Prerequisites

- **macOS** (Apple Silicon or Intel)
- **Java 25 JDK** (`java -version`)
- **Apache Maven 3.9+** (`mvn -version`)
- **Node.js 20+ & npm** (`node -v`, `npm -v`)
- **MySQL 8.0 / 9.x** running on port `3306`
- **Ollama** running on port `11434` with `qwen2.5:7b`

## 2. Database Setup (MySQL)

Ensure MySQL is running and create `careerpilot_db` (Hibernate also creates it automatically when `createDatabaseIfNotExist=true` is in `DB_URL`):

```bash
brew services start mysql
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS careerpilot_db;"
```

Tables are automatically managed via JPA/Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

## 3. Local AI Setup (Ollama + Qwen 2.5 7B)

```bash
ollama serve
ollama pull qwen2.5:7b
curl http://localhost:11434/api/tags
```

Verify `qwen2.5:7b` appears in the model list.

## 4. Backend Configuration & Run

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your MySQL credentials and a strong `JWT_SECRET` (at least 32 characters):

```dotenv
SERVER_PORT=8080
DB_URL=jdbc:mysql://localhost:3306/careerpilot_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=replace-with-at-least-32-byte-random-hex-or-base64-secret
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Run tests or start the server:

```bash
mvn test
mvn spring-boot:run
```

## 5. Frontend Setup & Run

```bash
cd frontend
cp .env.example .env
npm install
npm run test
npm run dev
```

Access the application at `http://localhost:5173`.

## 6. Production Database Setup (TiDB Cloud Starter)

Local development continues to use MySQL via the default profile (`application.properties`). For production deployments targeting **TiDB Cloud Starter**, activate the `prod` Spring profile (`SPRING_PROFILES_ACTIVE=prod`), which loads `backend/src/main/resources/application-prod.properties`.

Configure the following environment variables in your deployment platform (never commit real values to Git; see `backend/.env.prod.example` for placeholders):

- `SPRING_PROFILES_ACTIVE=prod`
- `TIDB_HOST=<your-tidb-host>`
- `TIDB_PORT=4000`
- `TIDB_DATABASE=<your-tidb-database>`
- `TIDB_USERNAME=<your-tidb-username>`
- `TIDB_PASSWORD=<your-tidb-password>`
- `JPA_DDL_AUTO=update` (or `validate` after initial table creation)
- `AI_PROVIDER=groq`
- `GROQ_API_KEY=<your-groq-api-key>`
- `GROQ_BASE_URL=https://api.groq.com/openai/v1`
- `GROQ_MODEL=openai/gpt-oss-120b`
- `JWT_SECRET=<your-strong-jwt-secret>`
- `CORS_ALLOWED_ORIGINS=<your-frontend-url>`

The production profile uses `org.hibernate.community.dialect.TiDBDialect`, enforces TLS (`sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3`) over port `4000`, and routes AI inference to GroqCloud when `AI_PROVIDER=groq` (while local development defaults to `AI_PROVIDER=ollama`).

