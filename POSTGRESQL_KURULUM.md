# PostgreSQL Veritabanı Kurulum Rehberi

## 📋 Genel Bakış

Bu proje, tüm verileri **PostgreSQL** veritabanında saklayacak şekilde yapılandırılmıştır. Spring Boot JPA/Hibernate kullanarak otomatik olarak veritabanı tablolarını oluşturur.

## 🗄️ Veritabanı Yapısı

### Tablolar

1. **our_company** - Sistem sahibi şirket bilgileri
2. **users** - Kullanıcı hesapları (giriş ve kimlik doğrulama)
3. **customer_company** - Müşteri şirketler
4. **product** - Ürün bilgileri (stok, fiyat, vb.)
5. **sales_orders** - Müşteri siparişleri
6. **order_item_details** - Sipariş kalemleri
7. **product_price_history** - Fiyat geçmişi (opsiyonel)

### İlişkiler (Entity Relations)

```
our_company
    ├── users (1:N)
    └── product (1:N)

customer_company
    └── sales_orders (1:N)

sales_orders
    └── order_item_details (1:N)

product
    └── order_item_details (1:N - via productName)
```

## 🚀 Kurulum Adımları

### 1. PostgreSQL Kurulumu

#### Windows
```bash
# PostgreSQL indirin: https://www.postgresql.org/download/windows/
# Kurulum sırasında:
# - Şifre: postgres (veya kendi şifrenizi belirleyin)
# - Port: 5432 (varsayılan)
```

#### macOS
```bash
brew install postgresql
brew services start postgresql
```

#### Linux
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

### 2. Veritabanı Oluşturma

PostgreSQL'e bağlanın:
```bash
psql -U postgres
```

Veritabanını oluşturun:
```sql
CREATE DATABASE pricing;
```

Veritabanından çıkış:
```sql
\q
```

### 3. Uygulama Yapılandırması

`application.properties` dosyası zaten yapılandırılmıştır:

```properties
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/pricing}
spring.datasource.username=${SPRING_DATASOURCE_USERNAME:postgres}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:postgres}

# Hibernate otomatik tablo oluşturma
spring.jpa.hibernate.ddl-auto=update
```

### 4. Ortam Değişkenleri (Opsiyonel)

Farklı veritabanı ayarları için ortam değişkenleri kullanabilirsiniz:

**Windows (PowerShell):**
```powershell
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/pricing"
$env:SPRING_DATASOURCE_USERNAME="postgres"
$env:SPRING_DATASOURCE_PASSWORD="your_password"
```

**Linux/macOS:**
```bash
export SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/pricing"
export SPRING_DATASOURCE_USERNAME="postgres"
export SPRING_DATASOURCE_PASSWORD="your_password"
```

## 📊 Veritabanı Şeması (Otomatik Oluşturulur)

Spring Boot uygulaması ilk kez çalıştırıldığında, aşağıdaki tablolar otomatik olarak oluşturulur:

### our_company
```sql
CREATE TABLE our_company (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    tax_id VARCHAR(255) UNIQUE,
    invoice_api_key VARCHAR(255)
);
```

### users
```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    role VARCHAR(50) DEFAULT 'ADMIN',
    company_id BIGINT NOT NULL,
    FOREIGN KEY (company_id) REFERENCES our_company(id)
);
```

### customer_company
```sql
CREATE TABLE customer_company (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    tax_id VARCHAR(255) UNIQUE
);
```

### product
```sql
CREATE TABLE product (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    purchase_price DECIMAL(19,2) NOT NULL,
    sale_price DECIMAL(19,2) NOT NULL,
    current_stock INTEGER NOT NULL,
    unit VARCHAR(50),
    company_id BIGINT NOT NULL,
    FOREIGN KEY (company_id) REFERENCES our_company(id)
);
```

### sales_orders
```sql
CREATE TABLE sales_orders (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    source_type VARCHAR(50),
    raw_content TEXT,
    created_at TIMESTAMP,
    status VARCHAR(50),
    FOREIGN KEY (customer_id) REFERENCES customer_company(id)
);
```

### order_item_details
```sql
CREATE TABLE order_item_details (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL,
    unit VARCHAR(50),
    unit_price DECIMAL(19,2),
    is_parsed_correctly BOOLEAN,
    FOREIGN KEY (order_id) REFERENCES sales_orders(id) ON DELETE CASCADE
);
```

## 🔧 İlk Veri Yükleme

Uygulama ilk kez çalıştırıldığında, `DataInitializer` sınıfı otomatik olarak varsayılan bir şirket oluşturur:

```java
// Otomatik oluşturulan:
Demo Şirketi (Tax ID: 0000000000)
```

## 📝 Kullanıcı Kaydı ve Giriş

### 1. Kullanıcı Kaydı

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
    "username": "admin",
    "password": "admin123",
    "email": "admin@example.com"
}
```

**Response:**
```json
{
    "message": "Kayıt başarıyla tamamlandı. Lütfen giriş yapınız.",
    "success": true,
    "username": "admin"
}
```

Kullanıcı kaydı sırasında:
- ✅ Şifre BCrypt ile hashlenip veritabanına kaydedilir
- ✅ Kullanıcı varsayılan "Demo Şirketi"ne atanır
- ✅ Rol otomatik olarak "ADMIN" olarak ayarlanır
- ✅ Tüm veriler `users` tablosuna kaydedilir

### 2. Kullanıcı Girişi

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
    "username": "admin",
    "password": "admin123"
}
```

**Response:**
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## 🔍 Veritabanı Sorgulama

### PostgreSQL'e Bağlanma
```bash
psql -U postgres -d pricing
```

### Kullanışlı Sorgular

**Tüm kullanıcıları listele:**
```sql
SELECT u.id, u.username, u.email, u.role, c.name as company_name
FROM users u
JOIN our_company c ON u.company_id = c.id;
```

**Tüm ürünleri listele:**
```sql
SELECT p.id, p.name, p.purchase_price, p.sale_price, p.current_stock, c.name as company_name
FROM product p
JOIN our_company c ON p.company_id = c.id;
```

**Tüm siparişleri listele:**
```sql
SELECT s.id, cc.name as customer_name, s.created_at, s.status
FROM sales_orders s
JOIN customer_company cc ON s.customer_id = cc.id
ORDER BY s.created_at DESC;
```

**Sipariş detaylarını görüntüle:**
```sql
SELECT oi.product_name, oi.quantity, oi.unit, oi.unit_price
FROM order_item_details oi
WHERE oi.order_id = 1;
```

## 🐳 Docker ile PostgreSQL

Docker kullanarak PostgreSQL çalıştırmak için:

```bash
docker run --name postgres-bitirme \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=pricing \
  -p 5432:5432 \
  -d postgres:15
```

## 🔒 Güvenlik Notları

1. **Şifre Güvenliği**: Tüm kullanıcı şifreleri BCrypt ile hashlenmiştir
2. **JWT Token**: Kullanıcı kimlik doğrulaması için JWT kullanılır
3. **SQL Injection**: JPA Repository kullanımı SQL injection'a karşı koruma sağlar
4. **Şirket İzolasyonu**: Her kullanıcı sadece kendi şirketinin verilerine erişebilir

## 📈 Veri Akışı

1. **Kayıt (Register)**
   ```
   Frontend → POST /auth/register → AuthController
       → UserRepository.save() → PostgreSQL (users tablosu)
   ```

2. **Giriş (Login)**
   ```
   Frontend → POST /auth/login → AuthController
       → UserRepository.findByUsername() → PostgreSQL
       → JWT Token Üretimi → Frontend
   ```

3. **Ürün Ekleme**
   ```
   Frontend → POST /api/v1/products → ProductController
       → ProductService → ProductRepository.save()
       → PostgreSQL (product tablosu)
   ```

4. **Sipariş Oluşturma**
   ```
   Frontend → POST /api/v1/orders → SalesOrderController
       → SalesOrderService → SalesOrderRepository.save()
       → PostgreSQL (sales_orders, order_item_details tabloları)
   ```

## 🧪 Test Etme

### 1. Uygulama Çalıştırma
```bash
cd backend/bitirmeProjesi
mvn spring-boot:run
```

### 2. Veritabanı Kontrolü
```bash
psql -U postgres -d pricing -c "SELECT * FROM users;"
```

### 3. API Test (Postman/curl)
```bash
# Kayıt
curl -X POST http://localhost:8085/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123","email":"test@test.com"}'

# Giriş
curl -X POST http://localhost:8085/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123"}'
```

## ❓ Sorun Giderme

### Bağlantı Hatası
```
Error: Connection refused
```
**Çözüm**: PostgreSQL servisinin çalıştığından emin olun
```bash
# Windows
# Services'den "postgresql" servisini kontrol edin

# Linux/macOS
sudo service postgresql status
```

### Veritabanı Bulunamadı
```
Error: database "pricing" does not exist
```
**Çözüm**: Veritabanını oluşturun
```sql
CREATE DATABASE pricing;
```

### Kimlik Doğrulama Hatası
```
Error: password authentication failed
```
**Çözüm**: `application.properties` dosyasında şifreyi kontrol edin

## 📚 Kaynaklar

- [PostgreSQL Dokümantasyonu](https://www.postgresql.org/docs/)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)
- [Hibernate ORM](https://hibernate.org/orm/)

---

**Not**: Bu proje Spring Boot'un otomatik tablo oluşturma özelliğini (`hibernate.ddl-auto=update`) kullanır. Production ortamında bu ayar `validate` olarak değiştirilmeli ve migration tool'ları (Flyway/Liquibase) kullanılmalıdır.
