const errorHandler=(err,req,res,next)=> {
       console.error('Hata Yakalandı:',err.stack);
       const statusCode=err.statusCode|| 500;
       const message=err.message||  'Sunucu tarafında beklenmeyen bir hata oluştu.';

    res.status(statusCode).json({
        success:false,
        hata:message
    });


};
module.exports=errorHandler;