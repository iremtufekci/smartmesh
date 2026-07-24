# SmartMesh 🌆📍

SmartMesh, vatandaşların çevrelerindeki altyapı, yol, elektrik ve benzeri kentsel sorunları bildirerek yetkililere ulaştırdığı, yapay zeka destekli akıllı bir şehir yönetim ve sorun takip platformudur.

## 🚀 Özellikler

* **Rol Tabanlı Yetkilendirme:** Vatandaş, Çalışan, Admin ve Süper Admin rolleri.
* **Yapay Zeka Destekli Kategorizasyon:** Yüklenen fotoğraf ve açıklamaların FastAPI servisi üzerinden yapay zeka ile analiz edilerek otomatik sınıflandırılması.
* **PostGIS Entegrasyonu:** Coğrafi veriler (koordinatlar) sayesinde sorun konumlarının haritalandırılması ve saha çalışanları için en kısa rota optimizasyonu.
* **Gelişmiş Yönetim Paneli:** Adminlerin sorunları ilgili çalışanlara yönlendirmesi ve süreç takibi.

---

## 🛠️ Kullanılan Teknolojiler

* **Frontend:** React.js / TypeScript, Next.js, Tailwind CSS, Zustand, React Hook Form
* **Backend:** Node.js, Express.js, Sequelize ORM, JWT
* **AI Servisi:** Python, FastAPI, REST API
* **Veritabanı:** PostgreSQL + PostGIS

---

## 📁 Proje Mimarisi (Backend)

Backend katmanı modüler ve sürdürülebilir olması amacıyla şu yapıyla kurulmuştur:
- `config/`: Veritabanı ve ortam ayarları
- `models/`: Sequelize veritabanı tabloları
- `controllers/`: İsteklerin işlendiği mantık katmanı
- `routes/`: API endpoint yönlendiricileri
- `middlewares/`: Yetkilendirme ve güvenlik katmanları
- `services/`: Harici API ve yapay zeka servis entegrasyonları

---

## ⚙️ Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için sırasıyla şu adımları izleyin:

### 1. Depoyu Klonlayın
```bash
git clone [https://github.com/iremtufekci/smartmesh.git](https://github.com/iremtufekci/smartmesh.git)
cd smartmesh
