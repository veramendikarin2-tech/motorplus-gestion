FROM maven:3.9.11-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -ntp dependency:go-offline
COPY src ./src
RUN mvn -B -ntp package -DskipTests
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S motorplus && adduser -S -G motorplus motorplus
WORKDIR /app
COPY --from=build /app/target/motorplus-api-1.0.0.jar app.jar
USER motorplus
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
