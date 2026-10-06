const{User} = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcrypt');

class UserService {
    // Tüm kullanıcıları getiren fonksiyon
    async getAllUsers() {
        return await User.findAll();
    }

    async getWorkers() {
        const { Issue } = require('../models');

        const workers = await User.findAll({
            where: { role: 'worker' },
            attributes: ['id', 'name', 'email', 'role', 'workerStatus', 'createdAt'],
            order: [['name', 'ASC']],
        });

        const workersWithStatus = await Promise.all(
            workers.map(async (worker) => {
                const activeTasks = await Issue.count({
                    where: {
                        assignedWorkerId: worker.id,
                        status: { [Op.in]: ['assigned', 'in_progress'] },
                    },
                });

                const inProgressTasks = await Issue.count({
                    where: {
                        assignedWorkerId: worker.id,
                        status: 'in_progress',
                    },
                });

                return {
                    ...worker.toJSON(),
                    activeTasks,
                    inProgressTasks,
                    status: worker.workerStatus || 'available',
                };
            })
        );

        return workersWithStatus;
    }

    async getAdmins() {
        const ONLINE_WINDOW_MS = 30 * 60 * 1000;
        const now = Date.now();

        const admins = await User.findAll({
            where: { role: 'admin' },
            attributes: ['id', 'name', 'email', 'role', 'accountStatus', 'lastLoginAt', 'suspensionReason', 'createdAt'],
            order: [['name', 'ASC']],
        });

        const adminRows = admins.map((admin) => {
            const lastLoginAt = admin.lastLoginAt ? new Date(admin.lastLoginAt) : null;
            const isOnline =
                lastLoginAt !== null && now - lastLoginAt.getTime() <= ONLINE_WINDOW_MS;

            return {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                accountStatus: admin.accountStatus || 'active',
                lastLoginAt: admin.lastLoginAt,
                suspensionReason: admin.suspensionReason,
                createdAt: admin.createdAt,
                isOnline,
            };
        });

        const total = adminRows.length;
        const online = adminRows.filter((admin) => admin.isOnline).length;
        const suspended = adminRows.filter((admin) => admin.accountStatus === 'suspended').length;
        const offline = Math.max(0, total - online);

        return {
            stats: { total, online, offline, suspended },
            admins: adminRows,
        };
    }

    async getSuperAdminUserProfile(userId) {
        const ONLINE_WINDOW_MS = 30 * 60 * 1000;
        const now = Date.now();
        const { Issue } = require('../models');

        const user = await User.findByPk(userId, {
            attributes: { exclude: ['password'] },
        });

        if (!user) {
            throw new Error('Kullanıcı bulunamadı.');
        }

        if (!['admin', 'worker', 'citizen'].includes(user.role)) {
            throw new Error('Bu kullanıcı profili görüntülenemez.');
        }

        const lastLoginAt = user.lastLoginAt ? new Date(user.lastLoginAt) : null;
        const profile = {
            ...user.toJSON(),
            isOnline:
                lastLoginAt !== null && now - lastLoginAt.getTime() <= ONLINE_WINDOW_MS,
        };

        if (user.role === 'worker') {
            profile.activeTasks = await Issue.count({
                where: {
                    assignedWorkerId: user.id,
                    status: { [Op.in]: ['assigned', 'in_progress'] },
                },
            });
        }

        if (user.role === 'citizen') {
            profile.reportCount = await Issue.count({
                where: { citizenId: user.id },
            });
        }

        return profile;
    }

    async getManagedUsers() {
        const ONLINE_WINDOW_MS = 30 * 60 * 1000;
        const now = Date.now();
        const { Issue } = require('../models');

        const baseAttributes = [
            'id',
            'name',
            'email',
            'role',
            'accountStatus',
            'lastLoginAt',
            'suspensionReason',
            'createdAt',
            'workerStatus',
        ];

        const workers = await User.findAll({
            where: { role: 'worker' },
            attributes: baseAttributes,
            order: [['name', 'ASC']],
        });

        const citizens = await User.findAll({
            where: { role: 'citizen' },
            attributes: baseAttributes,
            order: [['name', 'ASC']],
        });

        const mapUser = (user) => {
            const lastLoginAt = user.lastLoginAt ? new Date(user.lastLoginAt) : null;
            return {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                accountStatus: user.accountStatus || 'active',
                lastLoginAt: user.lastLoginAt,
                suspensionReason: user.suspensionReason,
                createdAt: user.createdAt,
                workerStatus: user.workerStatus,
                isOnline:
                    lastLoginAt !== null && now - lastLoginAt.getTime() <= ONLINE_WINDOW_MS,
            };
        };

        const workerRows = await Promise.all(
            workers.map(async (worker) => {
                const activeTasks = await Issue.count({
                    where: {
                        assignedWorkerId: worker.id,
                        status: { [Op.in]: ['assigned', 'in_progress'] },
                    },
                });

                return {
                    ...mapUser(worker),
                    activeTasks,
                };
            })
        );

        const citizenRows = await Promise.all(
            citizens.map(async (citizen) => {
                const reportCount = await Issue.count({
                    where: { citizenId: citizen.id },
                });

                return {
                    ...mapUser(citizen),
                    reportCount,
                };
            })
        );

        const workerOnline = workerRows.filter((user) => user.isOnline).length;
        const workerSuspended = workerRows.filter((user) => user.accountStatus === 'suspended').length;
        const citizenOnline = citizenRows.filter((user) => user.isOnline).length;
        const citizenSuspended = citizenRows.filter((user) => user.accountStatus === 'suspended').length;

        return {
            stats: {
                workers: {
                    total: workerRows.length,
                    online: workerOnline,
                    suspended: workerSuspended,
                },
                citizens: {
                    total: citizenRows.length,
                    online: citizenOnline,
                    suspended: citizenSuspended,
                },
            },
            workers: workerRows,
            citizens: citizenRows,
        };
    }

    async promoteUserToAdmin(userId) {
        const { SystemLog } = require('../models');
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error('Kullanıcı bulunamadı.');
        }
        if (!['worker', 'citizen'].includes(user.role)) {
            throw new Error('Yalnızca personel veya vatandaş admin yapılabilir.');
        }

        const previousRole = user.role;

        await user.update({
            role: 'admin',
            workerStatus: null,
        });

        await SystemLog.create({
            level: 'info',
            message: `${user.name} (${previousRole}) belediye admini olarak atandı.`,
        });

        return await this.getUserById(userId);
    }

    async revokeAdminRole(userId) {
        const { SystemLog } = require('../models');
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error('Kullanıcı bulunamadı.');
        }
        if (user.role !== 'admin') {
            throw new Error('Yalnızca belediye adminlerinin yetkisi kaldırılabilir.');
        }

        await user.update({
            role: 'citizen',
            workerStatus: null,
            accountStatus: 'active',
            suspensionReason: null,
        });

        await SystemLog.create({
            level: 'info',
            message: `${user.name} belediye admin yetkisinden çıkarıldı ve vatandaş yapıldı.`,
        });

        return await this.getUserById(userId);
    }

    async updateMyProfile(userId, data) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('Kullanıcı bulunamadı.');
        }

        const allowedFields = ['name', 'email', 'phone', 'notifyEmail', 'notifySms', 'notifyPush'];
        const updateData = {};

        allowedFields.forEach((field) => {
            if (data[field] !== undefined) {
                updateData[field] = data[field];
            }
        });

        if (updateData.name !== undefined && !String(updateData.name).trim()) {
            throw new Error('Ad soyad zorunludur.');
        }
        if (updateData.email !== undefined && !String(updateData.email).trim()) {
            throw new Error('E-posta zorunludur.');
        }

        if (updateData.name) updateData.name = String(updateData.name).trim();
        if (updateData.email) updateData.email = String(updateData.email).trim();
        if (updateData.phone !== undefined) {
            updateData.phone = updateData.phone ? String(updateData.phone).trim() : null;
        }

        await user.update(updateData);

        return await this.getUserById(userId);
    }

    async changeMyPassword(userId, currentPassword, newPassword) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('Kullanıcı bulunamadı.');
        }

        if (!currentPassword || !newPassword) {
            throw new Error('Mevcut ve yeni şifre zorunludur.');
        }
        if (String(newPassword).length < 6) {
            throw new Error('Yeni şifre en az 6 karakter olmalıdır.');
        }

        const isValid = await bcrypt.compare(currentPassword, user.password);
        if (!isValid) {
            throw new Error('Mevcut şifre hatalı.');
        }

        await user.update({ password: await bcrypt.hash(newPassword, 10) });
        return true;
    }

    async deactivateMyAccount(userId) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('Kullanıcı bulunamadı.');
        }

        if (user.accountStatus === 'suspended') {
            throw new Error('Hesap zaten devre dışı.');
        }

        await user.update({
            accountStatus: 'suspended',
            suspensionReason: 'Kullanıcı tarafından gönüllü olarak devre dışı bırakıldı.',
        });

        return true;
    }

    async updateWorkerLocation(workerId, latitude, longitude) {
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        if (Number.isNaN(lat) || Number.isNaN(lng)) {
            throw new Error('Geçersiz konum koordinatları.');
        }

        const user = await User.findByPk(workerId);
        if (!user || user.role !== 'worker') {
            throw new Error('Geçersiz personel.');
        }

        await user.update({
            currentLocation: {
                type: 'Point',
                coordinates: [lng, lat],
            },
        });

        return { latitude: lat, longitude: lng };
    }

    async syncWorkerStatus(workerId) {
        const { Issue } = require('../models');

        const worker = await User.findByPk(workerId);
        if (!worker || worker.role !== 'worker') {
            return null;
        }

        const inProgressTasks = await Issue.count({
            where: {
                assignedWorkerId: workerId,
                status: 'in_progress',
            },
        });

        const workerStatus = inProgressTasks > 0 ? 'busy' : 'available';

        await worker.update({ workerStatus });

        return workerStatus;
    }
    //Id ye göre kullanıcıyı getiren fonksiyon
    async getUserById(id) {
        return await User.findByPk(id, {
            attributes: { exclude: ['password'] },
        });
    }
    // Yeni kullanıcı ekleyen fonksiyon
    async createUser(userData) {
        const { name, email, password, role } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        return await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            workerStatus: role === 'worker' ? 'available' : null,
        });
    }
    //Kullanıcıyı güncelleyen fonksiyon
    async updateUser(id, updateData) {
        const { SystemLog } = require('../models');
        const user = await User.findByPk(id);
        if (!user) {
            throw new Error('User not found');
        }

        const previousStatus = user.accountStatus;

        if (updateData.accountStatus === 'suspended') {
            const reason = updateData.suspensionReason?.trim();
            if (!reason) {
                throw new Error('Askıya alma nedeni zorunludur.');
            }
            updateData.suspensionReason = reason;
        }

        if (updateData.accountStatus === 'active') {
            updateData.suspensionReason = null;
        }

        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }

        const updatedUser = await user.update(updateData);

        if (updateData.accountStatus && updateData.accountStatus !== previousStatus) {
            if (updateData.accountStatus === 'suspended') {
                await SystemLog.create({
                    level: 'warning',
                    message: `${user.name} (${user.role}) hesabı askıya alındı: ${updateData.suspensionReason}`,
                });
            } else {
                await SystemLog.create({
                    level: 'info',
                    message: `${user.name} (${user.role}) hesabının askısı kaldırıldı.`,
                });
            }
        }

        return updatedUser;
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