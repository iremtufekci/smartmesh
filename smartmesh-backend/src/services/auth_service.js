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
// Belirtilen role göre test (şifresiz) giriş fonksiyonu
    async testLoginByRole(role) {
        // Sequelize kullanarak o role ait ilk kullanıcıyı buluyoruz
        const user = await User.findOne({ where: { role } });
        
        if (!user) {
            throw new Error(`Veritabanında '${role}' rolüne sahip kullanıcı bulunamadı.`);
        }

        // Normal girişle birebir aynı token yapısını üretiyoruz
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'gizli_anahtar',
            { expiresIn: '1d' }
        );

        return { 
            message: 'Test girişi başarılı!', 
            token, 
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            } 
        };
    }
}
module.exports=new AuthService();

