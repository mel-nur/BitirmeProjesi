#!/bin/bash
# ================================================
# PostgreSQL Hızlı Başlangıç Scripti
# Bitirme Projesi
# ================================================

echo "============================================"
echo "PostgreSQL Veritabanı Kurulumu Başlıyor..."
echo "============================================"

# Renk kodları
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# PostgreSQL'in kurulu olup olmadığını kontrol et
echo -e "\n${YELLOW}[1/6]${NC} PostgreSQL kurulumu kontrol ediliyor..."
if command -v psql &> /dev/null; then
    echo -e "${GREEN}✓${NC} PostgreSQL kurulu"
    psql --version
else
    echo -e "${RED}✗${NC} PostgreSQL kurulu değil!"
    echo "Lütfen PostgreSQL'i yükleyin: https://www.postgresql.org/download/"
    exit 1
fi

# PostgreSQL servisinin çalışıp çalışmadığını kontrol et
echo -e "\n${YELLOW}[2/6]${NC} PostgreSQL servisi kontrol ediliyor..."
if pg_isready -U postgres &> /dev/null; then
    echo -e "${GREEN}✓${NC} PostgreSQL servisi çalışıyor"
else
    echo -e "${RED}✗${NC} PostgreSQL servisi çalışmıyor!"
    echo "Lütfen PostgreSQL servisini başlatın"
    exit 1
fi

# Veritabanını oluştur
echo -e "\n${YELLOW}[3/6]${NC} 'pricing' veritabanı oluşturuluyor..."
if psql -U postgres -lqt | cut -d \| -f 1 | grep -qw pricing; then
    echo -e "${YELLOW}!${NC} Veritabanı zaten mevcut, atlanıyor..."
else
    psql -U postgres -c "CREATE DATABASE pricing;" 2>&1 | grep -q "ERROR"
    if [ $? -eq 0 ]; then
        echo -e "${RED}✗${NC} Veritabanı oluşturulamadı!"
        exit 1
    else
        echo -e "${GREEN}✓${NC} Veritabanı oluşturuldu"
    fi
fi

# Bağlantı testi
echo -e "\n${YELLOW}[4/6]${NC} Veritabanı bağlantısı test ediliyor..."
if psql -U postgres -d pricing -c "\q" &> /dev/null; then
    echo -e "${GREEN}✓${NC} Bağlantı başarılı"
else
    echo -e "${RED}✗${NC} Veritabanına bağlanılamadı!"
    exit 1
fi

# Örnek veri yükleme (opsiyonel)
echo -e "\n${YELLOW}[5/6]${NC} Örnek veri yüklensin mi? (y/n)"
read -r response
if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
    if [ -f "database_test.sql" ]; then
        echo "Örnek veriler yükleniyor..."
        psql -U postgres -d pricing -f database_test.sql > /dev/null 2>&1
        echo -e "${GREEN}✓${NC} Örnek veriler yüklendi"
    else
        echo -e "${YELLOW}!${NC} database_test.sql dosyası bulunamadı, atlanıyor..."
    fi
else
    echo "Örnek veri yükleme atlandı"
fi

# Tablo kontrolü
echo -e "\n${YELLOW}[6/6]${NC} Veritabanı durumu kontrol ediliyor..."
echo ""
psql -U postgres -d pricing -c "\dt"

echo ""
echo "============================================"
echo -e "${GREEN}PostgreSQL kurulumu tamamlandı!${NC}"
echo "============================================"
echo ""
echo "Veritabanı Bilgileri:"
echo "  • Host: localhost"
echo "  • Port: 5432"
echo "  • Database: pricing"
echo "  • Username: postgres"
echo ""
echo "Bağlantı komutu:"
echo "  psql -U postgres -d pricing"
echo ""
echo "Spring Boot uygulamasını başlatabilirsiniz:"
echo "  cd backend/bitirmeProjesi"
echo "  mvn spring-boot:run"
echo ""
