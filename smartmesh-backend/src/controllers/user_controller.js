const userService = require('../services/user_service');

// Tüm kullanıcıları getiren fonksiyon
exports.getAllUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers(); // Sorgu serviste yapıldı, burası sadece sonucu aldı
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// ID'ye göre kullanıcıyı getiren fonksiyon
exports.getUserById = async (req, res) => {
    try {
        const user = await userService.getUserById(req.params.id);
        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ error: 'User not found' });
        }
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Yeni kullanıcı ekleyen fonksiyon
exports.createUser = async (req, res) => {
    try {
        const newUser = await userService.createUser(req.body);
        res.status(201).json(newUser);
    } catch (error) {
        res.status(400).json({ error: 'Error creating user: ' + error.message });
    }
};

// Kullanıcıyı güncelleyen fonksiyon
exports.updateUser = async (req, res) => {
    try {
        const updatedUser = await userService.updateUser(req.params.id, req.body);
        if (!updatedUser) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({ mesaj: 'Kullanıcı başarıyla güncellendi!', user: updatedUser });
    } catch (error) {
        res.status(500).json({ hata: 'Güncelleme başarısız: ' + error.message });
    }
};

// Kullanıcıyı silen fonksiyon
exports.deleteUser = async (req, res) => {
    try {
        const success = await userService.deleteUser(req.params.id);
        if (!success) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({ mesaj: 'Kullanıcı başarıyla silindi!' });
    } catch (error) {
        res.status(500).json({ hata: 'Silme işlemi başarısız: ' + error.message });
    }
};