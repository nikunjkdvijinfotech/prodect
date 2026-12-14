const mongoose = require("mongoose")
const prodectmodel = require("../model/product")
const categorytModel = require("../model/category")


// add new post

async function post(req, res) {

    try {
        const { name, price, stock, category, status = "active" } = req.body

        if (!name || !price || !category) {
            return res.status(400).send({ messgae: "name  price and category are require." })
        }

        if (!mongoose.Types.ObjectId.isValid(category)) {
            return res.status(400).send({ message: "invalid category fild." })
        }

        const findcategory = await categorytModel.findById(category);


        if (!findcategory) {
            return res.status(404).send({ message: "category not found" })
        }


        const dublicatProdect = await prodectmodel.findOne({
            name: name.trim(),
            price: price,
        })


        if (dublicatProdect) {
            return res.status(409).send({ message: "this data already exist..." })
        }

        if (!req.file) {
            return res.status(400).send({ message: "Product image is required." });
        }
        const prodect = await prodectmodel.create({
            name,
            price,
            stock,
            category: findcategory._id,
            status,
            image: "/" + req.file.filename,
        });

        return res.status(201).send({ messgae: "prodect created.", prodect })

    } catch (error) {
        return res.status(500).send({ message: "internel error.", error })
    }

}

// show all prodect

async function show(req, res) {

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).send({ message: "not valid id" })
    }

    try {
        const prodect = await prodectmodel.find({
            category: id
        })

        const prodectle = prodect.length;

        if (prodectle === 0) {
            return res.status(404).send({ message: "not fond data" })
        }

        return res.status(200).send({ messageL: "all data.", prodect })

    } catch (error) {
        return res.status(500).send({ message: "internel error", error })
    }

}


//delete  prodect

async function deleteProdect(req, res) {

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).send({ message: "not valid id" })
    }
    try {
        const prodect = await prodectmodel.findByIdAndDelete(id)

        if (!prodect) {
            return res.status(404).send({ message: "not found data" })
        }
        return res.status(200).send({ message: " prodect delete" })
    }

    catch (error) {
        return res.status(500).send({ message: "internel error", error })
    }
}

//update prodect.

async function updateProdect(req, res) {

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).send({ message: "id invalid ,pls valid input" })
    }
    try {
        const prodect = await prodectmodel.findById(id)

        if (!prodect) {
            return res.status(404).send({ message: "data not found." })
        }
        const { name, price, stock, status } = req.body;

        if (name!==undefined) prodect.name = name;
        if (price!==undefined) prodect.price = price;
        if (stock!==undefined) prodect.stock = stock;
        if(status!==undefined)prodect.status=status;

        await prodect.save();
        return res.status(200).send({ message: "data update..",prodect })
        
    } catch (error) {
        return res.status(500).send({ message: "internol error", error })

    }

}

module.exports = { post, show, deleteProdect, updateProdect }