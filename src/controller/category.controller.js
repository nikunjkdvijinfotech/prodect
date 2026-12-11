const categorytModel = require("../model/category")
const mongoose = require("mongoose")


async function postCategory(req, res) {

  const { name, displayname, status = "active" } = req.body

  if (!name || !displayname) {
    return res.status(400).send({ message: "name and displayname are required." })
  }


  const isexisting = await categorytModel.findOne({
    $or: [
      { name: name.trim().toLowerCase() },
      { displayName: { $regex: `^${displayname.trim()}$`, $options: "i" } },
    ]
  })

  if (isexisting) {
    return res.status(409).send({ message: "category already exists.(dublicat value)" })
  };

  const category = await categorytModel.create({
    name,
    displayName: displayname,
    status
  })
  return res.status(201).send({ message: "category post.", category })
}

//find all category
async function getCategoriy(req, res) {

  const category = await categorytModel.find();

  return res.status(200).send({ message: "all category. ", category })

}

//find by Id  category.

async function findCategoryOne(req, res) {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send({ message: "places Enter right id " })
  }
  try {
    const category = await categorytModel.findById(id);

    if (!category) {
      return res.status(404).send({ message: "not found category." })
    }

    return res.status(200).send({ message: "successfully find  category", category })

  }
  catch (error) {

    return res.status(500).send({ message: "internol error", error })
  }


}

// update 
async function categoryUpdate(req, res) {

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send({ message: "id invalid" })
  }
  try {
    const category = await categorytModel.findById(id)

    if (!category) {
      return res.status(404).send({ message: "not found" })
    }
    const { name, displayname, status } = req.body;


    if (name) category.name = name.trim().toLowerCase();
    if (displayname) category.displayName = displayname.trim();
    if (status) category.status = status;

    await category.save()

    return res.status(200).send({ message: "successfully update." })
  }
  catch (error) {
    return res.status(500).send({ message: "internol error", error })
  }

}

async function deleteCategory(req, res) {

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send({ message: "invalid id" })
  }
  try {
    const category= await categorytModel.findByIdAndDelete(id);
    if(!category){
      return  res.status(404).send({message:"not foud."})
    }
 
 return  res.status(200).send({message:"successully deleted..",category})
  } catch (error) {
    return res.status(500).send({ messge: "internal error",error })

  }


}

module.exports = { postCategory, getCategoriy, findCategoryOne, categoryUpdate, deleteCategory }