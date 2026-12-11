const express=require("express")
const auth=require("../middleware/auth.middlewer")

const categoryController= require("../controller/category.controller")


const router=express.Router()



router.post("/new",auth.authAdmin,categoryController.postCategory)
router.get("/get",auth.authAdmin,categoryController.getCategoriy)
router.get("/get/:id",auth.authAdmin,categoryController.findCategoryOne)

router.patch("/update/:id",auth.authAdmin,categoryController.categoryUpdate)
 router.delete("/delete/:id",auth.authAdmin,categoryController.deleteCategory)


module.exports=router;
