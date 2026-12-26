# Stage 1: Build executable Spring Boot JAR with Maven and Java 25
FROM maven:3.9-eclipse-temurin-25 AS builder
WORKDIR /build

# Copy pom.xml first for dependency layer caching
COPY pom.xml .
RUN mvn -B -ntp dependency:go-offline

# Copy source and build executable JAR (tests run separately in CI/local)
COPY src ./src
RUN mvn -B -ntp clean package -DskipTests

# Stage 2: Lightweight Java 25 runtime optimized for Render 512 MB Free Tier
FROM eclipse-temurin:25-jre
WORKDIR /app

# Create non-root user and upload directory
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser \
    && mkdir -p /app/uploads/resumes \
    && chown -R appuser:appgroup /app

COPY --from=builder --chown=appuser:appgroup /build/target/careerpilot-backend-0.0.1-SNAPSHOT.jar /app/app.jar

USER appuser

# Bounded JVM memory defaults for 512 MB Render Free container (overridable via env)
ENV JAVA_TOOL_OPTIONS="-Xms64m -Xmx256m -XX:MaxMetaspaceSize=128m -XX:+UseSerialGC -Djava.security.egd=file:/dev/./urandom"
ENV SPRING_PROFILES_ACTIVE=prod
ENV PORT=8080

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
