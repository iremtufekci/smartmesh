
const multer = require('multer');
const path = require('path');

// Dosyanın nereye ve hangi isimle kaydedileceğini ayarlıyoruz
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'src/uploads/'); // Dosyaların saklanacağı klasör
    },
    filename: (req, file, cb) => {
        // Dosya adı çakışmasın diye başına zaman damgası ekliyoruz
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// Sadece resim dosyalarının yüklenmesine izin veren filtre
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Sadece resim dosyaları yüklenebilir!'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // Maksimum 5 MB boyut sınırı
});

module.exports = upload;