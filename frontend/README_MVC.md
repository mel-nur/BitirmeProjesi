# Frontend MVC Mimarisi

Bu proje, **Model-View-Controller (MVC)** mimarisi kullanılarak yeniden yapılandırılmıştır.

## 📁 Klasör Yapısı

```
frontend/
├── index.html              # Ana HTML dosyası
├── main.js                 # Uygulama giriş noktası
├── style.css               # Stil dosyası
└── js/
    ├── models/             # Veri modelleri
    │   ├── User.js
    │   ├── Product.js
    │   ├── Order.js
    │   ├── Customer.js
    │   └── AppState.js
    │
    ├── views/              # UI bileşenleri
    │   ├── BaseView.js
    │   ├── AuthView.js
    │   ├── DashboardView.js
    │   ├── HeaderView.js
    │   ├── ProductView.js
    │   ├── OrderView.js
    │   ├── WeeklyView.js
    │   └── ProfitView.js
    │
    ├── controllers/        # İş mantığı kontrolörleri
    │   ├── BaseController.js
    │   ├── AuthController.js
    │   ├── DashboardController.js
    │   ├── ProductController.js
    │   ├── OrderController.js
    │   ├── WeeklyController.js
    │   └── ProfitController.js
    │
    ├── services/           # API servisleri
    │   └── apiService.js
    │
    └── utils/              # Yardımcı fonksiyonlar
        └── helpers.js
```

## 🏗️ MVC Mimarisi

### Model (Veri Katmanı)
Model katmanı, uygulamanın veri yapılarını ve iş kurallarını temsil eder.

- **User.js**: Kullanıcı verilerini yönetir
- **Product.js**: Ürün verilerini ve hesaplamalarını içerir
- **Order.js**: Sipariş verilerini yönetir
- **Customer.js**: Müşteri bilgilerini tutar
- **AppState.js**: Uygulama durumunu merkezi olarak yönetir (State Management)

### View (Görünüm Katmanı)
View katmanı, kullanıcı arayüzünü oluşturur ve günceller.

- **BaseView.js**: Tüm view'ler için temel sınıf
- **AuthView.js**: Giriş ve kayıt sayfaları
- **DashboardView.js**: Ana sayfa görünümü
- **HeaderView.js**: Sayfa başlığı ve navigasyon
- **ProductView.js**: Ürün listesi ve yönetim arayüzü
- **OrderView.js**: Sipariş giriş formu
- **WeeklyView.js**: Haftalık raporlar arayüzü
- **ProfitView.js**: Kâr analizi görünümü

### Controller (Kontrol Katmanı)
Controller katmanı, kullanıcı etkileşimlerini yönetir ve Model ile View arasında köprü görevi görür.

- **BaseController.js**: Tüm controller'lar için temel sınıf
- **AuthController.js**: Kimlik doğrulama işlemlerini yönetir
- **DashboardController.js**: Ana sayfa işlemlerini kontrol eder
- **ProductController.js**: Ürün CRUD işlemlerini yönetir
- **OrderController.js**: Sipariş oluşturma sürecini kontrol eder
- **WeeklyController.js**: Haftalık raporları yönetir
- **ProfitController.js**: Kâr analizi işlemlerini kontrol eder

## 🔄 Veri Akışı

```
Kullanıcı Etkileşimi
        ↓
    Controller
        ↓
   API Service
        ↓
      Model
        ↓
      View
        ↓
    DOM Güncelleme
```

## 🎯 Avantajlar

1. **Separation of Concerns**: Her katman kendi sorumluluğuna odaklanır
2. **Yeniden Kullanılabilirlik**: Model ve View bileşenleri bağımsız olarak kullanılabilir
3. **Test Edilebilirlik**: Her katman ayrı ayrı test edilebilir
4. **Bakım Kolaylığı**: Kodun organize yapısı bakımı kolaylaştırır
5. **Ölçeklenebilirlik**: Yeni özellikler kolayca eklenebilir

## 🚀 Kullanım

### Yeni Bir Sayfa Eklemek

1. **Model Oluştur** (gerekirse):
```javascript
// js/models/NewModel.js
export class NewModel {
  constructor(data = {}) {
    this.property = data.property || '';
  }
}
```

2. **View Oluştur**:
```javascript
// js/views/NewView.js
import { BaseView } from './BaseView.js';

export class NewView extends BaseView {
  render(data) {
    const html = `<div>${data}</div>`;
    super.render(html);
  }
}
```

3. **Controller Oluştur**:
```javascript
// js/controllers/NewController.js
import { BaseController } from './BaseController.js';

export class NewController extends BaseController {
  async init() {
    // İş mantığı
    this.view.render(data);
    this.attachEvents();
  }
}
```

4. **main.js'e Ekle**:
```javascript
import { NewView } from './js/views/NewView.js';
import { NewController } from './js/controllers/NewController.js';

// App constructor içinde
this.newView = new NewView(this.mainContent);
this.newController = new NewController(this.newView, apiService);

// navigateTo metodunda
case 'newpage':
  this.newController.init();
  break;
```

## 📝 Notlar

- Tüm API çağrıları `apiService` üzerinden yapılır
- State yönetimi için `AppState` kullanılır
- Event'ler custom event'ler ile yönetilir
- Hata yönetimi BaseController'da merkezileştirilmiştir

## 🔗 API Entegrasyonu

API servisi, tüm HTTP isteklerini yönetir:

```javascript
// GET isteği
const data = await apiService.get('/api/endpoint');

// POST isteği
const result = await apiService.post('/api/endpoint', { data });

// PUT isteği
const updated = await apiService.put('/api/endpoint', { data });
```

## 🎨 Stil ve UI

Stil dosyası (`style.css`) değiştirilmemiştir ve tüm mevcut stiller korunmuştur.

---

**Not**: Eski `app.js` dosyası yedekleme amacıyla korunabilir. Yeni yapı `main.js` üzerinden çalışmaktadır.
