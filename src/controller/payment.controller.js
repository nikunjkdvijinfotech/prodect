const Stripe = require("stripe");
const crypto = require("crypto");
const mongoose = require("mongoose");
const oderModel = require("../model/oder.model")
const paymentModel = require("../model/payment.model")

const stripe = new Stripe(process.env.STRIPE_PRIVET_KEY)


//make link  from  payment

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
        const session = await stripe.checkout.sessions.create({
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


async function paymentSuccess(req, res) {
    try {
        const { id } = req.query;
        if (!id) {
            return res.status(400).send({ message: "session_id is required" });
        }

        const session = await stripe.checkout.sessions.retrieve(id);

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



async function allReceipts(req, res) {

    const { status="paid" } = req.body;
    try {
        const paySlip = await paymentModel.find({ paymentStatus: status }).populate("user", "name email phone -_id").populate("order", "items totalAmount address status")
        return res.status(200).send({ message: "all receipts", paySlip })

    } catch (error) {
        return res.status(500).send({ message: "internol error.", error })
    }
}

module.exports = { createPayment, paymentSuccess, allReceipts }