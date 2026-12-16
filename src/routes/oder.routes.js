const express=require("express")
const  oderController=require("../controller/oder.controller")
const aut = require("../middleware/auth.middlewer")

 const router=express.Router()



 router.post("/buy",aut.authuser,oderController.buyProdect)
 router.delete("/cancel/:id",aut.authuser,oderController.oderCancel)
 router.get("/myorder",aut.authuser,oderController.myorder)
 router.patch("/status/:id",aut.authuser,aut.authAdmin,oderController.updateStatus)
 router.get("/allorder",aut.authuser,aut.authAdmin,oderController.showAllOrder)
 


 module.exports=router
