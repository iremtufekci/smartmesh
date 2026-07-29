const { Category } = require('../models');

class CategoryService{
    //Tüm kategorileri getiren
    async getAllcategories(){
        return await Category.findAll();

    }
    //ıdye göre tek kategori getiren
    async getCategoryById(id){
        const category = await Category.findByPk(id);
        if (!category) {
            throw new Error('Kategori bulunamadı');
        }
        return category;
    }
    //Yeni kategori ekleyen
    async createCategory(categoryData){
        const { name, description } = categoryData;
        return await Category.create({ name, description });
    }
    //Kategori güncelleyen
    async updateCategory(id,updateData){
        const category = await Category.findByPk(id);
        if (!category) {
            throw new Error('Kategori bulunamadı');
        }
        return await category.update(updateData);
    }
    //Kategori silen
    async deleteCategory(id){
        const category = await Category.findByPk(id);
        if (!category) {
            throw new Error('Kategori bulunamadı');
        }
        await category.destroy();
        return true;
    }

}

module.exports=new CategoryService();