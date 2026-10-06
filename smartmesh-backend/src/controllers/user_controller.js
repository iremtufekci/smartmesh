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

exports.getWorkers = async (req, res) => {
    try {
        const workers = await userService.getWorkers();
        res.status(200).json(workers);
    } catch (error) {
        console.error('Error fetching workers:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.getAdmins = async (req, res) => {
    try {
        const result = await userService.getAdmins();
        res.status(200).json(result);
    } catch (error) {
        console.error('Error fetching admins:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.getManagedUsers = async (req, res) => {
    try {
        const result = await userService.getManagedUsers();
        res.status(200).json(result);
    } catch (error) {
        console.error('Error fetching managed users:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.getSuperAdminUserProfile = async (req, res) => {
    try {
        const profile = await userService.getSuperAdminUserProfile(req.params.id);
        res.status(200).json(profile);
    } catch (error) {
        const status = error.message === 'Kullanıcı bulunamadı.' ? 404 : 400;
        res.status(status).json({ error: error.message });
    }
};

exports.updateAdminAccountStatus = async (req, res) => {
    try {
        const { accountStatus, suspensionReason } = req.body;
        const admin = await userService.getUserById(req.params.id);

        if (!admin || admin.role !== 'admin') {
            return res.status(404).json({ error: 'Admin bulunamadı.' });
        }

        if (!['active', 'suspended'].includes(accountStatus)) {
            return res.status(400).json({ error: 'Geçersiz hesap durumu.' });
        }

        const updatedAdmin = await userService.updateUser(req.params.id, {
            accountStatus,
            suspensionReason: accountStatus === 'suspended' ? suspensionReason : null,
        });

        const profile = await userService.getSuperAdminUserProfile(req.params.id);

        res.status(200).json({
            mesaj: accountStatus === 'suspended'
                ? 'Admin hesabı askıya alındı.'
                : 'Admin hesabı tekrar aktifleştirildi.',
            admin: profile,
            user: profile,
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.revokeAdminPrivileges = async (req, res) => {
    try {
        const user = await userService.revokeAdminRole(req.params.id);
        res.status(200).json({
            mesaj: `${user.name} artık vatandaş olarak kayıtlı. Admin yetkileri kaldırıldı.`,
            user,
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.promoteManagedUserToAdmin = async (req, res) => {
    try {
        const user = await userService.promoteUserToAdmin(req.params.id);
        res.status(200).json({
            mesaj: `${user.name} belediye admini olarak atandı.`,
            user,
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateManagedUserAccountStatus = async (req, res) => {
    try {
        const { accountStatus, suspensionReason } = req.body;
        const user = await userService.getUserById(req.params.id);

        if (!user || !['worker', 'citizen'].includes(user.role)) {
            return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
        }

        if (!['active', 'suspended'].includes(accountStatus)) {
            return res.status(400).json({ error: 'Geçersiz hesap durumu.' });
        }

        const updatedUser = await userService.updateUser(req.params.id, {
            accountStatus,
            suspensionReason: accountStatus === 'suspended' ? suspensionReason : null,
        });

        const profile = await userService.getSuperAdminUserProfile(req.params.id);

        res.status(200).json({
            mesaj: accountStatus === 'suspended'
                ? 'Hesap askıya alındı.'
                : 'Hesap tekrar aktifleştirildi.',
            user: profile,
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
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

exports.updateMyLocation = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        if (latitude == null || longitude == null) {
            return res.status(400).json({ error: 'Enlem ve boylam zorunludur.' });
        }

        const location = await userService.updateWorkerLocation(req.user.id, latitude, longitude);
        res.status(200).json({ mesaj: 'Konum güncellendi.', location });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateMyProfile = async (req, res) => {
    try {
        const user = await userService.updateMyProfile(req.user.id, req.body);
        res.status(200).json({ mesaj: 'Profil güncellendi.', user });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.changeMyPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        await userService.changeMyPassword(req.user.id, currentPassword, newPassword);
        res.status(200).json({ mesaj: 'Şifre başarıyla güncellendi.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deactivateMyAccount = async (req, res) => {
    try {
        await userService.deactivateMyAccount(req.user.id);
        res.status(200).json({ mesaj: 'Hesabınız devre dışı bırakıldı.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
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