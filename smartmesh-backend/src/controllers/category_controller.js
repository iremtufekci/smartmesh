const categoryService = require('../services/category_service');

// Tüm kategorileri getiren fonksiyon
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await categoryService.getAllcategories();
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Kategoriler getirilirken hata oluştu: ' + error.message });
    }
};

// ID'ye göre tek bir kategori getiren fonksiyon
exports.getCategoryById = async (req, res) => {
    try {
        const category = await categoryService.getCategoryById(req.params.id);
        res.status(200).json(category);
    } catch (error) {
        const statusCode = error.message === 'Kategori bulunamadı' ? 404 : 500;
        res.status(statusCode).json({ error: error.message });
    }
};

// Yeni kategori ekleyen fonksiyon
exports.createCategory = async (req, res) => {
    try {
        const newCategory = await categoryService.createCategory(req.body);
        res.status(201).json(newCategory);
    } catch (error) {
        res.status(500).json({ error: 'Kategori oluşturulurken hata oluştu: ' + error.message });
    }
};

// Kategori güncelleyen fonksiyon
exports.updateCategory = async (req, res) => {
    try {
        const updatedCategory = await categoryService.updateCategory(req.params.id, req.body);
        res.status(200).json({ mesaj: 'Kategori başarıyla güncellendi!', category: updatedCategory });
    } catch (error) {
        const statusCode = error.message === 'Kategori bulunamadı' ? 404 : 500;
        res.status(statusCode).json({ hata: error.message });
    }
};

// Kategori silen fonksiyon
exports.deleteCategory = async (req, res) => {
    try {
        await categoryService.deleteCategory(req.params.id);
        res.status(200).json({ mesaj: 'Kategori başarıyla silindi.' });
    } catch (error) {
        const statusCode = error.message === 'Kategori bulunamadı' ? 404 : 500;
        res.status(statusCode).json({ hata: error.message });
    }
};