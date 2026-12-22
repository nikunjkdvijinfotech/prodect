const express = require("express");
const auth = require("../middleware/auth.middlewer");
const paymentController = require("../controller/payment.controller");

const router = express.Router();

router.post("/pay", auth.authuser, paymentController.createPayment);
router.get("/success", paymentController.paymentSuccess);
router.get("/cancel", (req, res) => res.send({ message: "Payment cancelled" }));


router.get("/payslip",auth.authuser,auth.authAdmin,paymentController.allReceipts)
router.post("/refund",auth.authuser,auth.authAdmin,paymentController.refundPayment)
router.get("/bill", auth.authuser, paymentController.paybill);


module.exports = router;
