# ================================================
# PostgreSQL Hızlı Başlangıç Scripti (Windows)
# Bitirme Projesi
# ================================================

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "PostgreSQL Veritabanı Kurulumu Başlıyor..." -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

# PostgreSQL'in kurulu olup olmadığını kontrol et
Write-Host "`n[1/6] PostgreSQL kurulumu kontrol ediliyor..." -ForegroundColor Yellow
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if ($psqlPath) {
    Write-Host "✓ PostgreSQL kurulu" -ForegroundColor Green
    psql --version
} else {
    Write-Host "✗ PostgreSQL kurulu değil!" -ForegroundColor Red
    Write-Host "Lütfen PostgreSQL'i yükleyin: https://www.postgresql.org/download/" -ForegroundColor Yellow
    exit 1
}

# PostgreSQL servisinin çalışıp çalışmadığını kontrol et
Write-Host "`n[2/6] PostgreSQL servisi kontrol ediliyor..." -ForegroundColor Yellow
$service = Get-Service -Name postgresql* -ErrorAction SilentlyContinue | Where-Object {$_.Status -eq 'Running'}
if ($service) {
    Write-Host "✓ PostgreSQL servisi çalışıyor" -ForegroundColor Green
} else {
    Write-Host "✗ PostgreSQL servisi çalışmıyor!" -ForegroundColor Red
    Write-Host "Lütfen PostgreSQL servisini başlatın (Services.msc)" -ForegroundColor Yellow
    exit 1
}

# Veritabanını oluştur
Write-Host "`n[3/6] 'pricing' veritabanı oluşturuluyor..." -ForegroundColor Yellow
$dbExists = psql -U postgres -lqt 2>&1 | Select-String "pricing"
if ($dbExists) {
    Write-Host "! Veritabanı zaten mevcut, atlanıyor..." -ForegroundColor Yellow
} else {
    psql -U postgres -c "CREATE DATABASE pricing;" 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Veritabanı oluşturuldu" -ForegroundColor Green
    } else {
        Write-Host "✗ Veritabanı oluşturulamadı!" -ForegroundColor Red
        Write-Host "Şifre: postgres (varsayılan)" -ForegroundColor Yellow
        exit 1
    }
}

# Bağlantı testi
Write-Host "`n[4/6] Veritabanı bağlantısı test ediliyor..." -ForegroundColor Yellow
psql -U postgres -d pricing -c "\q" 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Bağlantı başarılı" -ForegroundColor Green
} else {
    Write-Host "✗ Veritabanına bağlanılamadı!" -ForegroundColor Red
    exit 1
}

# Örnek veri yükleme (opsiyonel)
Write-Host "`n[5/6] Örnek veri yüklensin mi? (y/n)" -ForegroundColor Yellow
$response = Read-Host
if ($response -match '^[yY]$') {
    if (Test-Path "database_test.sql") {
        Write-Host "Örnek veriler yükleniyor..." -ForegroundColor Cyan
        psql -U postgres -d pricing -f database_test.sql 2>&1 | Out-Null
        Write-Host "✓ Örnek veriler yüklendi" -ForegroundColor Green
    } else {
        Write-Host "! database_test.sql dosyası bulunamadı, atlanıyor..." -ForegroundColor Yellow
    }
} else {
    Write-Host "Örnek veri yükleme atlandı" -ForegroundColor Gray
}

# Tablo kontrolü
Write-Host "`n[6/6] Veritabanı durumu kontrol ediliyor..." -ForegroundColor Yellow
Write-Host ""
psql -U postgres -d pricing -c "\dt"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "PostgreSQL kurulumu tamamlandı!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Veritabanı Bilgileri:" -ForegroundColor Cyan
Write-Host "  • Host: localhost"
Write-Host "  • Port: 5432"
Write-Host "  • Database: pricing"
Write-Host "  • Username: postgres"
Write-Host ""
Write-Host "Bağlantı komutu:" -ForegroundColor Cyan
Write-Host "  psql -U postgres -d pricing" -ForegroundColor White
Write-Host ""
Write-Host "Spring Boot uygulamasını başlatabilirsiniz:" -ForegroundColor Cyan
Write-Host "  cd backend\bitirmeProjesi" -ForegroundColor White
Write-Host "  mvn spring-boot:run" -ForegroundColor White
Write-Host ""
