
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const { User } = require('../models');
//Kullanıcı giriş fonksiyonu
exports.login=async(req,res)=>{
    try {
    const {email,password}=req.body;

    const user=await User.findOne({where:{email}});
    if(!user){
        return res.status(404).json({error:'Kullanıcı bulunamadı'});
    }
    const isPasswordValid=await bcrypt.compare(password,user.password);
    if(!isPasswordValid){
        return res.status(401).json({error:'Geçersiz şifre'});
    }

    //token oluşturma
    const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'gizli_anahtar',
            { expiresIn: '1d' }
        );

        res.status(200).json({ mesaj: 'Giriş başarılı!', token });
    } catch (error) {
        res.status(500).json({ hata: 'Giriş yapılırken hata oluştu: ' + error.message });
    }
};

//Kayıt fonksiyonu
exports.register = async (req, res) => {
    try {
        // req.body içinden username yerine name alıyoruz
        const { name, email, password, role } = req.body; 
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Veritabanına name olarak kaydediyoruz
        const newUser = await User.create({ name, email, password: hashedPassword, role }); 
        
        res.status(201).json({ mesaj: 'Kayıt başarılı!', user: newUser });
    } catch (error) {
        res.status(400).json({ hata: 'Kayıt yapılırken hata oluştu: ' + error.message });
    }
};
