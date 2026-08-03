require('dotenv').config(); // .env dosyasını okuyabilmek için eklendi
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

// authenticate yerine sync kullanıyoruz. 
// { alter: true } parametresi modellerdeki değişiklikleri veritabanına otomatik yansıtır.
sequelize.sync({ alter: true })
    .then(() => {
        console.log('Veritabanı bağlantısı sağlandı ve tablolar başarıyla oluşturuldu/güncellendi!');
        
        app.listen(PORT, () => {
            console.log(`Sunucu ${PORT} portunda başarıyla çalışıyor...`);
        });
    })
    .catch(err => {
        console.error('Veritabanına bağlanırken veya tabloları oluştururken hata oluştu:', err);
    });