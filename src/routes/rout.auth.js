const express = require("express")
const authcontroller = require("../controller/auth.controller")
const authMiddleware = require("../middleware/auth.middlewer")
const { route } = require("./route.category")



const router = express.Router()



router.post("/registeradmin",authMiddleware.authuser, authMiddleware.authAdmin, authcontroller.registerAdmin)
router.post("/registeruser", authcontroller.ragisteruser)
router.post("/login", authcontroller.userLogin)
router.put("/update-password",authMiddleware.authuser,authcontroller.updatePassword)
router.post("/new-token",authcontroller.getrefreshToken)


router.get("/profile",authMiddleware.authuser,authcontroller.profile)


router.post("/forgatePassword",authcontroller.forgatePasword);
router.post("/verify-otp",authcontroller.verifyotp);
router.post("/change-password",authcontroller.changePassword);
router.post("/logout",authMiddleware.authuser,authcontroller.logout);


module.exports = router
