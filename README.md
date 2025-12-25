# 🎓 Bitirme Projesi - Stok ve Sipariş Yönetim Sistemi

## 📋 Proje Özeti

Bu proje, **PostgreSQL** veritabanı kullanan, AI destekli bir stok ve sipariş yönetim sistemidir. Kullanıcılar kaydolabilir, ürünlerini yönetebilir, siparişleri takip edebilir ve kâr analizi yapabilir.

## 🏗️ Teknoloji Stack

### Backend
- **Java 17** - Spring Boot 3.5.8
- **Spring Security** - JWT Authentication
- **Spring Data JPA** - Hibernate ORM
- **PostgreSQL** - Veritabanı
- **Maven** - Dependency Management
- **BCrypt** - Şifre Hashleme

### Frontend
- **HTML5/CSS3/JavaScript (ES6+)**
- **MVC Mimari** - Model-View-Controller
- **Fetch API** - HTTP İstekleri
- **JWT** - Token-based Authentication

### AI Service
- **Python** - FastAPI
- **OCR/NLP** - Görüntü ve Metin İşleme

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container Orchestration
- **Nginx** - Web Server

## 📁 Proje Yapısı

```
code/
├── backend/
│   └── bitirmeProjesi/
│       ├── src/main/java/com/melikenur/bitirmeProjesi/
│       │   ├── entity/          # JPA Entity'ler (User, Product, Order vb.)
│       │   ├── repository/      # Spring Data Repositories
│       │   ├── service/         # Business Logic
│       │   ├── controller/      # REST Controllers
│       │   ├── config/          # Security, JWT, DataInitializer
│       │   ├── dto/             # Data Transfer Objects
│       │   └── util/            # Utility Classes
│       ├── src/main/resources/
│       │   └── application.properties
│       └── pom.xml
│
├── frontend/
│   ├── js/
│   │   ├── models/              # Data Models
│   │   ├── views/               # UI Views
│   │   ├── controllers/         # Controllers
│   │   ├── services/            # API Service
│   │   └── utils/               # Helper Functions
│   ├── index.html
│   ├── main.js                  # App Entry Point
│   └── style.css
│
├── ai_service/
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker-compose.yml
├── setup_postgres.ps1           # Windows PostgreSQL Setup
├── setup_postgres.sh            # Linux/Mac PostgreSQL Setup
├── database_test.sql            # Test & Example Data
├── POSTGRESQL_KURULUM.md        # PostgreSQL Setup Guide
└── POSTGRESQL_DOGRULAMA.md      # Validation Report
```

## 🚀 Kurulum ve Çalıştırma

### Ön Gereksinimler

- Java 17+
- Maven 3.6+
- PostgreSQL 15+
- Node.js (opsiyonel, frontend için)
- Docker & Docker Compose (opsiyonel)

### 1. Veritabanı Kurulumu

#### Windows (PowerShell)
```powershell
.\setup_postgres.ps1
```

#### Linux/macOS
```bash
chmod +x setup_postgres.sh
./setup_postgres.sh
```

#### Manuel Kurulum
```bash
# PostgreSQL'e bağlan
psql -U postgres

# Veritabanı oluştur
CREATE DATABASE pricing;

# Çıkış
\q
```

### 2. Backend Başlatma

```bash
cd backend/bitirmeProjesi
mvn clean install
mvn spring-boot:run
```

Backend şu adreste çalışacak: `http://localhost:8085`

### 3. AI Service Başlatma

```bash
cd ai_service
pip install -r requirements.txt
python main.py
```

AI Service şu adreste çalışacak: `http://localhost:8000`

### 4. Frontend Başlatma

```bash
cd frontend
# Tarayıcıda index.html'i açın veya:
python -m http.server 3000
```

Frontend şu adreste çalışacak: `http://localhost:3000`

### 5. Docker ile Çalıştırma (Tümü Birden)

```bash
docker-compose up -d
```

Tüm servisler otomatik olarak başlayacak:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8085`
- AI Service: `http://localhost:8000`
- PostgreSQL: `localhost:5432`

## 📚 API Dokümantasyonu

### Authentication

#### Kullanıcı Kaydı
```http
POST /auth/register
Content-Type: application/json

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

#### Kullanıcı Girişi
```http
POST /auth/login
Content-Type: application/json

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

### Products

#### Tüm Ürünleri Getir
```http
GET /api/v1/products
Authorization: Bearer <token>
```

#### Ürün Ekle
```http
POST /api/v1/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Domates",
  "purchasePrice": 5.50,
  "salePrice": 8.00,
  "currentStock": 100,
  "unit": "KG"
}
```

### Orders

#### Sipariş Oluştur
```http
POST /api/v1/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "customerName": "ABC Market",
  "orderDate": "2025-12-24T10:00:00",
  "items": [
    {
      "productName": "Domates",
      "quantity": 10,
      "unit": "KG"
    }
  ]
}
```

## 🗄️ Veritabanı Yapısı

### Tablolar

1. **our_company** - Şirket bilgileri
2. **users** - Kullanıcı hesapları
3. **customer_company** - Müşteri şirketler
4. **product** - Ürün bilgileri
5. **sales_orders** - Siparişler
6. **order_item_details** - Sipariş kalemleri
7. **product_price_history** - Fiyat geçmişi

### ER Diyagram

```
our_company
    ├── users (1:N)
    └── product (1:N)

customer_company
    └── sales_orders (1:N)
        └── order_item_details (1:N)
```

## 🔐 Güvenlik

- ✅ **BCrypt** şifre hashleme
- ✅ **JWT** token-based authentication
- ✅ **Spring Security** endpoint protection
- ✅ **CORS** yapılandırması
- ✅ **SQL Injection** koruması (JPA)
- ✅ **XSS** koruması

## 📊 Özellikler

### ✅ Kullanıcı Yönetimi
- Kullanıcı kaydı
- Güvenli giriş (JWT)
- Şifre hashleme (BCrypt)
- Role-based access control

### ✅ Ürün Yönetimi
- Ürün ekleme/düzenleme/silme
- Stok takibi
- Fiyat yönetimi (alış/satış)
- Fiyat geçmişi

### ✅ Sipariş Yönetimi
- Manuel sipariş girişi
- AI destekli sipariş ayrıştırma
- Sipariş takibi
- Müşteri bazlı sipariş listesi

### ✅ Raporlama
- Haftalık satış raporları
- Kâr analizi
- Ürün bazlı toplam satışlar
- Müşteri bazlı sipariş özeti

### ✅ AI Özellikleri
- Görüntüden sipariş ayrıştırma (OCR)
- Metin analizi (NLP)
- Otomatik ürün tanıma

## 🧪 Test

### Unit Test
```bash
cd backend/bitirmeProjesi
mvn test
```

### Veritabanı Test
```bash
psql -U postgres -d pricing -f database_test.sql
```

### API Test (Postman)
1. Import: `postman_collection.json` (oluşturulacak)
2. Environment: `http://localhost:8085`
3. Run Collection

## 📖 Detaylı Dokümantasyon

- [PostgreSQL Kurulum Rehberi](POSTGRESQL_KURULUM.md)
- [PostgreSQL Doğrulama Raporu](POSTGRESQL_DOGRULAMA.md)
- [Frontend MVC Yapısı](frontend/README_MVC.md)
- [MVC Dönüşüm Özeti](frontend/MVC_DONUSUM_OZETI.md)

## 🐛 Sorun Giderme

### Backend Başlamıyor
```
Error: Connection refused to PostgreSQL
```
**Çözüm**: PostgreSQL servisinin çalıştığından emin olun
```bash
# Windows: Services.msc'den kontrol edin
# Linux/Mac:
sudo service postgresql status
```

### Veritabanı Bağlantı Hatası
```
Error: password authentication failed
```
**Çözüm**: `application.properties` dosyasında şifre ve kullanıcı adını kontrol edin

### Frontend Token Hatası
```
Error: 401 Unauthorized
```
**Çözüm**: Giriş yapıp yeni token alın

## 📝 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.

## 👥 Geliştirici

- **Melike Nur** - Backend & Database
- **GitHub Copilot** - Frontend MVC Architecture

## 📞 İletişim

Sorularınız için issue açabilirsiniz.

---

**Son Güncelleme**: 24 Aralık 2025
**Versiyon**: 2.0.0 (PostgreSQL Entegrasyon)
