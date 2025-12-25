-- ================================================
-- PostgreSQL Test ve Örnek Veri Scripti
-- Bitirme Projesi
-- ================================================

-- Veritabanına bağlan
\c pricing

-- ================================================
-- 1. Mevcut Verileri Görüntüleme
-- ================================================

-- Şirket bilgileri
SELECT 'OUR COMPANY DATA:' as info;
SELECT * FROM our_company;

-- Kullanıcılar
SELECT 'USERS DATA:' as info;
SELECT id, username, email, role, company_id FROM users;

-- Müşteri şirketler
SELECT 'CUSTOMER COMPANIES:' as info;
SELECT * FROM customer_company;

-- Ürünler
SELECT 'PRODUCTS:' as info;
SELECT p.id, p.name, p.purchase_price, p.sale_price, p.current_stock, p.unit, c.name as company
FROM product p
LEFT JOIN our_company c ON p.company_id = c.id;

-- ================================================
-- 2. Örnek Veri Ekleme (Test için)
-- ================================================

-- Örnek müşteri şirket ekle
INSERT INTO customer_company (name, tax_id) 
VALUES 
    ('ABC Market', '1234567890'),
    ('XYZ Gıda', '0987654321'),
    ('Mega Market', '1122334455')
ON CONFLICT (name) DO NOTHING;

-- Örnek ürünler ekle (şirket ID'si 1 olduğu varsayılarak)
INSERT INTO product (name, purchase_price, sale_price, current_stock, unit, company_id)
SELECT 
    'Domates', 5.50, 8.00, 100, 'KG', id
FROM our_company 
WHERE name = 'Demo Şirketi'
ON CONFLICT (name) DO NOTHING;

INSERT INTO product (name, purchase_price, sale_price, current_stock, unit, company_id)
SELECT 
    'Biber', 7.00, 10.00, 80, 'KG', id
FROM our_company 
WHERE name = 'Demo Şirketi'
ON CONFLICT (name) DO NOTHING;

INSERT INTO product (name, purchase_price, sale_price, current_stock, unit, company_id)
SELECT 
    'Patlıcan', 6.00, 9.00, 60, 'KG', id
FROM our_company 
WHERE name = 'Demo Şirketi'
ON CONFLICT (name) DO NOTHING;

INSERT INTO product (name, purchase_price, sale_price, current_stock, unit, company_id)
SELECT 
    'Salatalık', 4.00, 6.50, 120, 'KG', id
FROM our_company 
WHERE name = 'Demo Şirketi'
ON CONFLICT (name) DO NOTHING;

INSERT INTO product (name, purchase_price, sale_price, current_stock, unit, company_id)
SELECT 
    'Patates', 3.50, 5.00, 200, 'KG', id
FROM our_company 
WHERE name = 'Demo Şirketi'
ON CONFLICT (name) DO NOTHING;

-- ================================================
-- 3. Yararlı Sorgular
-- ================================================

-- Kullanıcı sayısı
SELECT 'TOPLAM KULLANICI SAYISI:' as info, COUNT(*) as sayi FROM users;

-- Ürün sayısı
SELECT 'TOPLAM URUN SAYISI:' as info, COUNT(*) as sayi FROM product;

-- Müşteri sayısı
SELECT 'TOPLAM MUSTERI SAYISI:' as info, COUNT(*) as sayi FROM customer_company;

-- Sipariş sayısı
SELECT 'TOPLAM SIPARIS SAYISI:' as info, COUNT(*) as sayi FROM sales_orders;

-- ================================================
-- 4. Ürün Kar Analizi
-- ================================================

SELECT 
    'URUN KAR ANALIZI:' as info,
    p.name as urun_adi,
    p.purchase_price as alis_fiyati,
    p.sale_price as satis_fiyati,
    (p.sale_price - p.purchase_price) as birim_kar,
    ROUND(((p.sale_price - p.purchase_price) / p.sale_price * 100)::numeric, 2) as kar_orani,
    p.current_stock as stok
FROM product p
ORDER BY birim_kar DESC;

-- ================================================
-- 5. Son Siparişler (Varsa)
-- ================================================

SELECT 
    'SON SIPARISLER:' as info,
    s.id,
    cc.name as musteri,
    s.created_at as tarih,
    s.status as durum,
    COUNT(oi.id) as kalem_sayisi
FROM sales_orders s
JOIN customer_company cc ON s.customer_id = cc.id
LEFT JOIN order_item_details oi ON s.id = oi.order_id
GROUP BY s.id, cc.name, s.created_at, s.status
ORDER BY s.created_at DESC
LIMIT 10;

-- ================================================
-- 6. Sipariş Detayları (İlk 5 sipariş için)
-- ================================================

SELECT 
    'SIPARIS DETAYLARI:' as info,
    s.id as siparis_id,
    cc.name as musteri,
    oi.product_name as urun,
    oi.quantity as miktar,
    oi.unit as birim,
    oi.unit_price as birim_fiyat,
    (oi.quantity * oi.unit_price) as toplam
FROM sales_orders s
JOIN customer_company cc ON s.customer_id = cc.id
JOIN order_item_details oi ON s.id = oi.order_id
ORDER BY s.id DESC
LIMIT 20;

-- ================================================
-- 7. Stok Durumu Raporu
-- ================================================

SELECT 
    'STOK DURUMU:' as info,
    name as urun_adi,
    current_stock as mevcut_stok,
    unit as birim,
    CASE 
        WHEN current_stock = 0 THEN 'KRITIK - STOK YOK'
        WHEN current_stock < 50 THEN 'DUSUK STOK'
        WHEN current_stock < 100 THEN 'ORTA STOK'
        ELSE 'YETERLi STOK'
    END as stok_durumu
FROM product
ORDER BY current_stock ASC;

-- ================================================
-- 8. Müşteri Sipariş Özeti
-- ================================================

SELECT 
    'MUSTERI SIPARIS OZETI:' as info,
    cc.name as musteri,
    COUNT(s.id) as siparis_sayisi,
    SUM(oi.quantity * oi.unit_price) as toplam_tutar
FROM customer_company cc
LEFT JOIN sales_orders s ON cc.id = s.customer_id
LEFT JOIN order_item_details oi ON s.id = oi.order_id
GROUP BY cc.id, cc.name
ORDER BY toplam_tutar DESC NULLS LAST;

-- ================================================
-- 9. Veritabanı İstatistikleri
-- ================================================

SELECT 
    'VERİTABANI İSTATİSTİKLERİ:' as info,
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
    n_live_tup as row_count
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- ================================================
-- 10. Temizleme (Dikkatli Kullanın!)
-- ================================================

-- Tüm siparişleri sil (test için)
-- TRUNCATE TABLE order_item_details CASCADE;
-- TRUNCATE TABLE sales_orders CASCADE;

-- Tüm ürünleri sil (test için)
-- TRUNCATE TABLE product CASCADE;

-- Tüm müşterileri sil (test için)
-- TRUNCATE TABLE customer_company CASCADE;

-- ================================================
-- 11. Backup ve Restore Komutları
-- ================================================

-- Veritabanı yedeği alma (Terminal'de çalıştırın):
-- pg_dump -U postgres -d pricing -f pricing_backup.sql

-- Veritabanını geri yükleme (Terminal'de çalıştırın):
-- psql -U postgres -d pricing -f pricing_backup.sql

-- ================================================
-- 12. Performance ve İndeks Kontrolleri
-- ================================================

-- Eksik indeksler
SELECT 
    schemaname,
    tablename,
    attname,
    n_distinct,
    correlation
FROM pg_stats
WHERE schemaname = 'public'
ORDER BY n_distinct DESC;

-- Tablo boyutları
SELECT 
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS total_size,
    pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) AS table_size,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS index_size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
