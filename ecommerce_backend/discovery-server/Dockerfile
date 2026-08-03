FROM eclipse-temurin:17-jre-alpine
LABEL maintainer="ecommerce-team"
WORKDIR /app
COPY target/discovery-server-1.0.0.jar app.jar
EXPOSE 8761
ENTRYPOINT ["java", "-jar", "app.jar"]
