const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, SystemLog } = require('../models');
const { validateRegisterPayload } = require('../utils/register_validation');
const superAdminService = require('./super_admin_service');
const demoCitizenService = require('./demo_citizen_service');
const demoWorkerService = require('./demo_worker_service');

class  AuthService {
    async issueLoginToken(user) {
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'gizli_anahtar',
            { expiresIn: '1d' }
        );

        return token;
    }

    async loginSuperAdmin(email, password, ipAddress = '127.0.0.1') {
        if (!superAdminService.isSuperAdminEmail(email)) {
            throw new Error('Kullanıcı bulunamadı');
        }

        if (!superAdminService.validateSuperAdminPassword(password)) {
            await SystemLog.create({
                level: 'error',
                message: `Geçersiz süper admin şifre denemesi: ${email}`,
                ipAddress,
            });
            throw new Error('Geçersiz şifre');
        }

        const user = await superAdminService.ensureSuperAdminUser();

        await SystemLog.create({
            level: 'info',
            message: `${user.name} (super_admin) sisteme giriş yaptı.`,
            ipAddress,
        });

        await user.update({ lastLoginAt: new Date() });

        const token = await this.issueLoginToken(user);

        return { message: 'Giriş başarılı!', token, user };
    }

    // Kullanıcı giriş fonksiyonu
    async login(email, password, ipAddress = '127.0.0.1') {
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (superAdminService.isSuperAdminEmail(normalizedEmail)) {
            return this.loginSuperAdmin(normalizedEmail, password, ipAddress);
        }

        const user = await User.findOne({ where: { email: normalizedEmail } });
        if (!user) {
            await SystemLog.create({
                level: 'error',
                message: `Başarısız giriş denemesi: ${normalizedEmail} bulunamadı.`,
                ipAddress,
            });
            throw new Error('Kullanıcı bulunamadı');
        }

        if (user.role === 'super_admin') {
            await SystemLog.create({
                level: 'error',
                message: `Yetkisiz süper admin giriş denemesi: ${normalizedEmail}`,
                ipAddress,
            });
            throw new Error('Geçersiz giriş bilgileri');
        }

        if (user.accountStatus === 'suspended') {
            await SystemLog.create({
                level: 'warning',
                message: `Askıdaki hesap giriş denemesi: ${normalizedEmail}`,
                ipAddress,
            });
            const suspendedError = new Error(
                user.suspensionReason || 'Hesabınız askıya alınmıştır. Lütfen sistem yöneticisi ile iletişime geçin.'
            );
            suspendedError.code = 'ACCOUNT_SUSPENDED';
            throw suspendedError;
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            await SystemLog.create({
                level: 'error',
                message: `Geçersiz şifre denemesi: ${normalizedEmail}`,
                ipAddress,
            });
            throw new Error('Geçersiz şifre');
        }
        await SystemLog.create({
            level: 'info',
            message: `${user.name} (${user.role}) sisteme giriş yaptı.`,
            ipAddress,
        });
        await user.update({ lastLoginAt: new Date() });
        const token = await this.issueLoginToken(user);
        return {message: 'Giriş başarılı!', token, user};
    }
  async register(userData) {
    const payload = validateRegisterPayload(userData);

    if (superAdminService.isSuperAdminEmail(payload.email)) {
        throw new Error('Bu e-posta adresi kayıt için kullanılamaz.');
    }

    const existingEmail = await User.findOne({ where: { email: payload.email } });
    if (existingEmail) {
        throw new Error('Bu e-posta adresi zaten kayıtlı.');
    }

    const existingTc = await User.findOne({ where: { tcNo: payload.tcNo } });
    if (existingTc) {
        throw new Error('Bu T.C. kimlik numarası zaten kayıtlı.');
    }

    const existingPhone = await User.findOne({ where: { phone: payload.phone } });
    if (existingPhone) {
        throw new Error('Bu telefon numarası zaten kayıtlı.');
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);

    const user = await User.create({
        name: payload.name,
        email: payload.email,
        password: hashedPassword,
        role: payload.role,
        phone: payload.phone,
        tcNo: payload.tcNo,
        workerStatus: payload.role === 'worker' ? 'available' : null,
    });

    await SystemLog.create({
        level: 'info',
        message: `Yeni ${payload.role === 'worker' ? 'personel' : 'vatandaş'} kaydı: ${payload.name}`,
    });

    return user;
}
// Belirtilen role göre test (şifresiz) giriş fonksiyonu
    async testLoginByRole(role) {
        if (role === 'super_admin') {
            const user = await superAdminService.ensureSuperAdminUser();
            const token = await this.issueLoginToken(user);
            await user.update({ lastLoginAt: new Date() });

            return {
                message: 'Test girişi başarılı!',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
            };
        }

        if (role === 'citizen') {
            const user = await demoCitizenService.ensureDemoCitizenUser();
            const token = await this.issueLoginToken(user);
            await user.update({ lastLoginAt: new Date() });

            return {
                message: 'Test girişi başarılı!',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                },
            };
        }

        if (role === 'worker') {
            const user = await demoWorkerService.getTestWorkerUser();
            const token = await this.issueLoginToken(user);
            await user.update({ lastLoginAt: new Date() });

            return {
                message: 'Test girişi başarılı!',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                },
            };
        }

        const user = await User.findOne({
            where: { role, accountStatus: 'active' },
            order: [['id', 'ASC']],
        });
        
        if (!user) {
            throw new Error(`Veritabanında '${role}' rolüne sahip kullanıcı bulunamadı.`);
        }

        if (user.accountStatus === 'suspended') {
            const suspendedError = new Error(
                user.suspensionReason || 'Hesabınız askıya alınmıştır. Lütfen sistem yöneticisi ile iletişime geçin.'
            );
            suspendedError.code = 'ACCOUNT_SUSPENDED';
            throw suspendedError;
        }

        // Normal girişle birebir aynı token yapısını üretiyoruz
        const token = await this.issueLoginToken(user);

        await user.update({ lastLoginAt: new Date() });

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

    async getMe(userId) {
        const user = await User.findByPk(userId, {
            attributes: [
                'id',
                'name',
                'email',
                'phone',
                'tcNo',
                'role',
                'workerStatus',
                'accountStatus',
                'notifyEmail',
                'notifySms',
                'notifyPush',
                'createdAt',
                'updatedAt',
            ],
        });

        if (!user) {
            throw new Error('Kullanıcı bulunamadı.');
        }

        return user.get({ plain: true });
    }
}
module.exports=new AuthService();

