const { Category } = require('../models');
//tüm kategorileri getiren fonksiyon
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Kategoriler getirilirken hata oluştu: ' + error.message });
    }   
};

//Idye göre tek bir kategori getiren fonksiyon
exports.getCategoryById = async (req, res) => {
    try{
        const categories=await Category.findByPk(req.params.id);
        if (!categories) {
            return res.status(404).json({ error: 'Kategori bulunamadı' });
        }
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Kategori getirilirken hata oluştu: ' + error.message });

    }
};

//Yeni kategori ekleyen fonksiyon
exports.createCategory = async (req, res) => {
    try{
        const { name, description } = req.body;
        const newCategory = await Category.create({ name, description });
        res.status(201).json(newCategory);
    } catch (error) {
        res.status(500).json({ error: 'Kategori oluşturulurken hata oluştu: ' + error.message });

    }
};
//Kategori güncelleyen fonksiyon
exports.updateCategory = async (req, res) => {
    try {
        const category=await Category.findByPk(req.params.id);
        if (!category) {
            return res.status(404).json({ error: 'Kategori bulunamadı' });
        }
        await category.update(req.body);
        res.status(200).json({ mesaj: 'Kategori başarıyla güncellendi!', category });
    }
    catch (error) {
        res.status(500).json({ hata: 'Güncelleme başarısız: ' + error.message });
    }
};
//Kategori silen fonksiyon
exports.deleteCategory = async (req, res) => {
    try{
        const category=await Category.findByPk(req.params.id);
        if (!category) {
            return res.status(404).json({ error: 'Kategori bulunamadı' });
        }
        await category.destroy();
        res.status(200).json({ mesaj: 'Kategori başarıyla silindi.' });
    } catch (error) {
        res.status(500).json({ hata: 'Kategori silinirken hata oluştu: ' + error.message });
    }
};