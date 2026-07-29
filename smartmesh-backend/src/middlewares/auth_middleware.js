const jwt=require('jsonwebtoken');

const verifyToken=(req,res,next)=>{
     const authHeader=req.headers['authorization'];
     const token = authHeader && authHeader.split(' ')[1];
     if (!token) {
        return res.status(401).json({ success: false, hata: 'Erişim reddedildi. Token bulunamadı.' });
    }
    try{
        // auth_middleware.js içindeki ilgili satır:
const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gizli_anahtar');
         req.user=decoded;
         next();
    }
    catch(error){
        return res.status(403).json({ success: false, hata: 'Geçersiz veya süresi dolmuş token.' });

    }

};

//Rol kontrolü
const verifyRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ success: false, hata: 'Bu işlem için yetkiniz bulunmamaktadır.' });
        }
        next();
    };
};
module.exports={
    verifyToken,
    verifyRole
};