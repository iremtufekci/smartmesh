const authService = require('../services/auth_service');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.status(200).json({ mesaj: result.message, token: result.token });
    } catch (error) {
        const code = error.message === 'Kullanıcı bulunamadı' ? 404 : error.message === 'Geçersiz şifre' ? 401 : 500;
        res.status(code).json({ error: error.message });
    }
};

exports.register = async (req, res) => {
    try {
        const newUser = await authService.register(req.body);
        res.status(201).json({ mesaj: 'Kayıt başarılı!', user: newUser });
    } catch (error) {
        res.status(400).json({ hata: 'Kayıt yapılırken hata oluştu: ' + error.message });
    }
};
exports.testLogin = async (req, res) => {
    try {
        const { role } = req.params;
        const result = await authService.testLoginByRole(role);
        
        res.status(200).json({ 
            mesaj: result.message, 
            token: result.token,
            role: result.user.role,
            fullName: result.user.name 
        });
    } catch (error) {
        res.status(404).json({ hata: error.message });
    }
};