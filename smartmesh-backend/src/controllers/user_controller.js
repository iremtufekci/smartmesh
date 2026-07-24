const {User}=require('../models');

//Tüm kullanıcıları getiren fonksiyon
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll();
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

//Id ye göre kullanıcıyı getiren fonksiyon
 exports.getUserById = async (req, res) => {
    try {
        const user=await User.findByPk(req.params.id);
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

//Yeni kullanıcı ekleyen fonksiyon
exports.createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body; // username yerine name yaptık
        
        // Şifreyi güvenli hale getirmek için hashliyoruz
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = await User.create({ 
            name, 
            email, 
            password: hashedPassword, 
            role 
        });
        
        res.status(201).json(newUser);
    } catch (error) {
        res.status(400).json({ error: 'Error creating user: ' + error.message });
    }
};

//Kullanıcıyı güncelleyen fonksiyon
exports.updateUser = async (req, res) => {
    try {
        const user=await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
       
     await user.update(req.body);
        res.status(200).json({ mesaj: 'Kullanıcı başarıyla güncellendi!', user });
    } catch (error) {
        res.status(500).json({ hata: 'Güncelleme başarısız: ' + error.message });
    }
};

//Kullanıcıyı silen fonksiyon
exports.deleteUser = async (req, res) => {
    try {
        const user=await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        await user.destroy();
        res.status(200).json({ mesaj: 'Kullanıcı başarıyla silindi!' });
    } catch (error) {
        res.status(500).json({ hata: 'Silme işlemi başarısız: ' + error.message }); 

    }
};

