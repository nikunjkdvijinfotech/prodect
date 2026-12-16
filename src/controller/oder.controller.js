const mongoose = require("mongoose");
const oderModel = require("../model/oder.model");
const prodectmodel = require("../model/product");


// prodect buy
async function buyProdect(req, res) {
    try {
        const { prodect, quantity = 1, address } = req.body;

        if (!prodect || !address) {
            return res.status(400).send({ message: "prodect and address require" });
        }
        if (isNaN(quantity) || Number(quantity) < 1) {
            return res.status(400).send({ message: "minimum quantity 1" });
        }
        if (!mongoose.Types.ObjectId.isValid(prodect)) {
            return res.status(400).send({ message: "Invalid product id." });
        }

        const findProdect = await prodectmodel.findById(prodect);
        if (!findProdect) {
            return res.status(404).send({ message: "prodect not found" });
        }
        if (findProdect.status !== "active") {
            return res.status(400).send({ message: "prodect currently inActive." });
        }

        const qty = Number(quantity);
        if (findProdect.stock < qty) {
            return res.status(400).send({ message: `only ${findProdect.stock} stock available.` });
        }

        const totalAmount = findProdect.price * qty;

        findProdect.stock = findProdect.stock - qty;
        await findProdect.save();

        const oder = await oderModel.create({
            user: req.user.id,
            items: [
                {
                    product: findProdect._id,
                    quantity: qty,
                    price: findProdect.price,
                },
            ],
            totalAmount,
            address,
        });

        return res.status(201).send({ message: "oder placed successfully.", oder });
    } catch (error) {
        return res.status(500).send({ message: "internal error", error: error.message });
    }
}


// oderCancel
async function oderCancel(req, res) {

  try {
      const { id } = req.params;


    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).send({ message: "invalid id" })
    }

    const oderDelete = await oderModel.findByOneAndDelete({
        _id: id,
        user:req.user.id
    })
    if (!oderDelete) {
        return res.status(400).send({ message: " your order not found." })
    }
    
    for (const item of oderDelete.item){
        const  prodect =await prodectmodel.findById(item.prodect)
        if(prodect){
            prodect.stock=prodect.stock + item.quantity;
            await prodect.save()
        }
    }
//    await Promise.all(
//     oderDelete.items.map((item) =>
//         prodectmodel.findByIdAndUpdate(item.product, {
//             $inc: { stock: item.quantity },
//         })
//     )
// );
    return res.status(200).send({ message: "your order delete" });


  } catch (error) {
    return res.status(500).send({ message: "internol error",error });
  }
}
module.exports = { buyProdect };