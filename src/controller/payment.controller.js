const Stripe = require("stripe");
const crypto = require("crypto");
const mongoose = require("mongoose");
const oderModel = require("../model/oder.model")
const paymentModel = require("../model/payment.model");
const { status } = require("init");

const stripe = new Stripe(process.env.STRIPE_PRIVET_KEY)


//payment link make 
async function createPayment(req, res) {
    try {

        const { orderId } = req.body
        if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).send({ message: "valid orderId is required" })
        }

        const order = await oderModel.findOne({
            _id: orderId,
            user: req.user.id
        }).populate("items.product", "name")

        if (!order) {
            return res.status(404).send({ message: "order not found" })
        }
        if (order.paymentStatus == "paid") {
            return res.status(200).send({ message: " you are alredy pay " })
        }

        // format
        const lineItems = order.items.map((item) => ({
            price_data: {
                currency: "inr",
                product_data: {
                    name: item.product?.name || "prodect",
                },
                unit_amount: item.price * 100,
            },
            quantity: item.quantity
        }));


        // payment page
        const session = await stripe.checkout.sessions.create({// checkout.session.create {aa  link make kare che} 
            mode: "payment",
            line_items: lineItems,
            success_url: "http://localhost:3000/api/payment/success?id={CHECKOUT_SESSION_ID}",
            cancel_url: "http://localhost:3000/api/payment/cancel",
        });

        order.paymentid = session.id
        await order.save();

        return res.status(200).send({
            message: "Payment link ready!",
            paymentUrl: session.url,
        });

    } catch (error) {
        return res.status(500).send({ message: "internel error", error: error.message })

    }

}

// payment success
async function paymentSuccess(req, res) {
    try {
        const { id } = req.query;
        if (!id) {
            return res.status(400).send({ message: "session_id is required" });
        }

        const session = await stripe.checkout.sessions.retrieve(id);
        // stripe.checkout.sessions.retrieve { payment avel che ke nay te check  karva}
        if (session.payment_status === "paid") {
            const order = await oderModel.findOne({ paymentid: id });
            if (!order) {
                return res.status(404).send({ message: "Order not found." });
            }
            order.paymentStatus = "paid";
            order.status = "confirmed";

            let paySlip = await paymentModel.findOne({ stripeSessionId: id })
            if (!paySlip) {
                paySlip = await paymentModel.create({
                    user: order.user,
                    order: order._id,
                    receiptNo: "REC-" + Date.now() + "-" + crypto.randomInt(1000, 9999),
                    stripeSessionId: session.id,
                    transactionId: session.payment_intent,
                    amount: order.totalAmount,
                    paymentStatus: "paid",
                })
            }


            await order.save();
            return res.status(200).send({ message: "Payment Successful! Order Confirmed ✅", order, paySlip });
        }

        return res.status(400).send({ message: "Payment not completed." });
    } catch (error) {
        return res.status(500).send({ message: "Verify error", error: error.message });
    }
}

// all slip
async function allReceipts(req, res) {

    const { status = "paid" } = req.body;
    try {
        const paySlip = await paymentModel.find({ paymentStatus: status }).populate("user", "name email phone -_id").populate("order", "items totalAmount address status")
        return res.status(200).send({ message: "all receipts", paySlip })

    } catch (error) {
        return res.status(500).send({ message: "internol error.", error })
    }
}

//payment refund
async function refundPayment(req, res) {

    try {


        const { orderid } = req.body;

        if (!orderid || !mongoose.Types.ObjectId.isValid(orderid)) {
            return res.status(400).send({ message: "valid  order id required." })
        }

        const payslip = await paymentModel.findOne({ order: orderid })

        if (!payslip) {
            return res.status(404).send({ message: "payment receipt not fond" })
        }

        if (payslip.paymentStatus === "refunded") {
            return res.status(400).send({ message: "alredy refunded" })
        }

        if (payslip.paymentStatus !== "paid" || !payslip.transactionId) {
            return res.status(400).send({ message: "order payment not refund" })
        }



        const refund = await stripe.refunds.create({//stripe.refunds.create  {redymet function che je  refund nu kam kare ceh }
            payment_intent: payslip.transactionId,
            reason: "requested_by_customer"
        });

        payslip.refundId = refund.id;
        payslip.paymentStatus = "refunded";
        await payslip.save()


        const order = await oderModel.findById(orderid);
        if (order) {
            order.paymentStatus = "refunded";
            await order.save();
        }

        return res.status(200).send({
            message: "payment refunded successfully.",
            payslip,
            refund: {
                id: refund.id,
                status: refund.status,
                amount: refund.amount / 100
            }
        })

    }
    catch (error) {
        console.log(error);
        return res.status(500).send({
            message: "internel error", error: error.message

        });
    }
}


//show  onliy pay bill , onliy user
async function paybill(req, res) {
    try {

        const id = { user: req.user.id };

        if (req.query.status) {
            id.paymentStatus = req.query.status;
        }

        const paySlip = await paymentModel.find(id).populate("order", "item totalAmount address status")

        return res.status(200).send({
            message: "payment bill.",
            paySlip
        })

    } catch (error) {
        return res.status(500).send({ message: "internell error", error: error.message })
    }

}


module.exports = { createPayment, paymentSuccess, allReceipts, refundPayment,paybill }