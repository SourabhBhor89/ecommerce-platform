FROM eclipse-temurin:17-jre-alpine
LABEL maintainer="ecommerce-team"
WORKDIR /app
COPY target/notification-service-1.0.0.jar app.jar
EXPOSE 8086
ENTRYPOINT ["java", "-jar", "app.jar"]
