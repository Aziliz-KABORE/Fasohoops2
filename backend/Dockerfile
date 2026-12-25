# =========================================================
# Dockerfile — FasoHoops API
# Multi-étapes, utilisateur non-root, JRE allégé
# =========================================================

# ---- Étape 1 : Build -----------------------------------------------
FROM maven:3.9.9-eclipse-temurin-17-alpine AS build

WORKDIR /build

# Copier uniquement le pom.xml en premier pour profiter du cache Docker
COPY pom.xml .
COPY .mvn/ .mvn/

# Utiliser le miroir officiel Maven Central hébergé par Google (évite les HTTP 429
# fréquents sur les IPs mutualisées type Render) avec repli retry vers Central.
RUN mkdir -p /root/.m2 && \
  printf '<settings><mirrors><mirror><id>gcs-maven-central</id><mirrorOf>central</mirrorOf><url>https://maven-central.storage-download.googleapis.com/maven2</url></mirror></mirrors></settings>\n' > /root/.m2/settings.xml && \
  (mvn dependency:go-offline -B -q -Dmaven.artifact.threads=2 || \
   (rm -f /root/.m2/settings.xml && sleep 10 && mvn dependency:go-offline -B -q -Dmaven.artifact.threads=1 -Dmaven.wagon.http.retryHandler.count=5) || \
   (sleep 25 && mvn dependency:go-offline -B -q -Dmaven.artifact.threads=1 -Dmaven.wagon.http.retryHandler.count=5))

# Copier le code source et compiler (sans les tests)
COPY src/ src/
RUN mvn package -DskipTests -B -q -Dmaven.artifact.threads=2 -Dmaven.wagon.http.retryHandler.count=5 || \
  (rm -f /root/.m2/settings.xml && sleep 10 && mvn package -DskipTests -B -q -Dmaven.artifact.threads=1 -Dmaven.wagon.http.retryHandler.count=5)

# ---- Étape 2 : Runtime ----------------------------------------------
FROM eclipse-temurin:17-jre-alpine AS runtime

# Prendre les correctifs de sécurité Alpine disponibles au moment du build.
RUN apk upgrade --no-cache

# Sécurité : utilisateur non-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copier uniquement le JAR de l'étape de build
COPY --from=build /build/target/fasohoops-api-*.jar app.jar

# Droits sur le fichier (propriétaire = appuser)
RUN chown appuser:appgroup app.jar

USER appuser

# Port applicatif
EXPOSE 8080

# Healthcheck Docker natif
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -qO- http://localhost:8080/actuator/health || exit 1

# Démarrage JVM avec limite mémoire respectée dans le conteneur
ENTRYPOINT ["java", \
  "-XX:MaxRAMPercentage=75.0", \
  "-XX:+UseContainerSupport", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]

