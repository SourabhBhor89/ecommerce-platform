FROM eclipse-temurin:17-jre-alpine
LABEL maintainer="ecommerce-team"
WORKDIR /app
COPY target/api-gateway-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
