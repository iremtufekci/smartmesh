const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category_controller');
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware'); // Güvenlik middleware'lerini dahil ettik

// Kategorileri listeleme ve detay görme -> Herkese açık (Token gerekmez)
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);

// Yeni kategori ekleme -> Sadece 'admin' yapabilir
router.post('/', verifyToken, verifyRole('admin'), categoryController.createCategory);

// Kategori güncelleme -> Sadece 'admin' yapabilir
router.put('/:id', verifyToken, verifyRole('admin'), categoryController.updateCategory);

// Kategori silme -> Sadece 'admin' yapabilir
router.delete('/:id', verifyToken, verifyRole('admin'), categoryController.deleteCategory);

module.exports = router;