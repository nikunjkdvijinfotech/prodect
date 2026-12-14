const  express=require("express")
const router=express.Router()
const auth =require("../middleware/auth.middlewer")
const prodectController= require("../controller/prodect.controller")
const uplod=require("../middleware/uplod.middleware")


router.post("/post",auth.authAdmin,uplod.single("file"),prodectController.post)
router.get("/get/:id",prodectController.show)
router.delete("/delete/:id",auth.authAdmin,prodectController.deleteProdect)
router.patch("/update/:id",auth.authAdmin,prodectController.updateProdect)




module.exports=router
