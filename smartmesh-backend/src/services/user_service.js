const{User} = require('../models');
const bcrypt = require('bcrypt');

class UserService {
    // Tüm kullanıcıları getiren fonksiyon
    async getAllUsers() {
        return await User.findAll();
    }
    //Id ye göre kullanıcıyı getiren fonksiyon
    async getUserById(id) {
        return await User.findByPk(id);
    }
    // Yeni kullanıcı ekleyen fonksiyon
    async createUser(userData) {
        const { name, email, password, role } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        return await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });
    }
    //Kullanıcıyı güncelleyen fonksiyon
    async updateUser(id,updateData){
        const user=await User.findByPk(id);
        if (!user) {
            throw new Error('User not found');
        }
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }
        return await user.update(updateData);
    }
    //Kullanıcıyı silen fonksiyon
    async deleteUser(id) {
        const user=await User.findByPk(id);
        if (!user) {
            throw new Error('User not found');
        }
        return await user.destroy();
        return true;
    }
}
module.exports = new UserService();