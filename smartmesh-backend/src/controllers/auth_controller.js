const authService = require('../services/auth_service');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const ipAddress = req.ip || req.connection?.remoteAddress || '127.0.0.1';
        const result = await authService.login(email, password, ipAddress);
        const { password: _password, ...safeUser } = result.user.toJSON();
        res.status(200).json({ mesaj: result.message, token: result.token, user: safeUser });
    } catch (error) {
        if (error.code === 'ACCOUNT_SUSPENDED') {
            return res.status(403).json({ error: error.message, hata: error.message, suspended: true });
        }
        const code = error.message === 'Kullanıcı bulunamadı' ? 404 : error.message === 'Geçersiz şifre' ? 401 : 500;
        res.status(code).json({ error: error.message });
    }
};

exports.register = async (req, res) => {
    try {
        if (!req.body.termsAccepted) {
            return res.status(400).json({ hata: 'Kullanım koşullarını kabul etmelisiniz.' });
        }

        const newUser = await authService.register(req.body);
        const { password, ...safeUser } = newUser.toJSON();
        res.status(201).json({ mesaj: 'Kayıt başarılı!', user: safeUser });
    } catch (error) {
        res.status(400).json({
            hata: error.message,
            details: error.details || [error.message],
        });
    }
};
exports.testLogin = async (req, res) => {
    try {
        const { role } = req.params;
        const result = await authService.testLoginByRole(role);
        
        res.status(200).json({ 
            mesaj: result.message, 
            token: result.token,
            user: result.user,
            role: result.user.role,
            fullName: result.user.name,
        });
    } catch (error) {
        if (error.code === 'ACCOUNT_SUSPENDED') {
            return res.status(403).json({ hata: error.message, suspended: true });
        }
        res.status(404).json({ hata: error.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await authService.getMe(req.user.id);
        res.status(200).json(user);
    } catch (error) {
        res.status(404).json({ hata: error.message });
    }
};