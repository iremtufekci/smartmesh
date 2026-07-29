require('dotenv').config(); // .env dosyasını okuyabilmek için eklendi
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

// Veritabanı bağlantısını kontrol et ve sunucuyu başlat
sequelize.authenticate()
    .then(() => {
        console.log('Veritabanı bağlantısı başarıyla sağlandı.');
        
        app.listen(PORT, () => {
            console.log(`Sunucu ${PORT} portunda başarıyla çalışıyor...`);
        });
    })
    .catch(err => {
        console.error('Veritabanına bağlanırken hata oluştu:', err);
    });