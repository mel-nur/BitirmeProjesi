# Maven 3.9.x ve Java 17 temel imajı
FROM maven:3.9-eclipse-temurin-17

# Çalışma dizinini belirle
WORKDIR /app

# Proje dosyalarını kopyala
COPY bitirmeProjesi .

# Maven ile projeyi build et
RUN mvn clean package -DskipTests

# JRE temel imajına geç (daha hafif)
FROM eclipse-temurin:17-jre

WORKDIR /app

# Build önceki aşamadan jar dosyasını kopyala
COPY --from=0 /app/target/bitirmeProjesi-0.0.1-SNAPSHOT.jar app.jar

# Port'u expose et (uygulama 8085'te dinliyor)
EXPOSE 8085

# Spring Boot uygulamasını başlat
ENTRYPOINT ["java", "-jar", "app.jar"]
