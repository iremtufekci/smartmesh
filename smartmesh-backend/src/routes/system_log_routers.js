const express=require('express');
const router=express.Router();
const systemLogController=require('../controllers/system_log_controller');

router.get('/',systemLogController.getAllSystemLogs);

module.exports=router;