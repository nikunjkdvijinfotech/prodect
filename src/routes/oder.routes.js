const express=require("express")
const  oderController=require("../controller/oder.controller")
const aut = require("../middleware/auth.middlewer")

 const router=express.Router()



 router.post("/buy",aut.authuser,oderController.buyProdect)



 module.exports=router
