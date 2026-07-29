const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

class  AuthService {
    // Kullanıcı giriş fonksiyonu
    async login(email, password) {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            throw new Error('Kullanıcı bulunamadı');
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new Error('Geçersiz şifre');
        }
        const token=jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'gizli_anahtar',
            { expiresIn: '1d' }
        );
        return {message: 'Giriş başarılı!', token, user};
    }
  async register(userData) {
    const { name, email, password, role } = userData; // req.body yerine doğrudan parametreden alıyor
    const hashedPassword = await bcrypt.hash(password, 10);
    return await User.create({ name, email, password: hashedPassword, role });
}
}
module.exports=new AuthService();

