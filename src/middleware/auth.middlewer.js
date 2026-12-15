const jwt = require("jsonwebtoken")
const sessionModel = require("../model/session.model")

// /onliy use admin

async function authAdmin(req, res, next) {
    const tokoon = req.headers.authorization;
    const token = tokoon.substring(7);

    if (!token) {
        return res.status(401).send({ message: "token require." })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_PRIVET_KEY)
        if (decoded.role !== "admin") {
            return res.status(401).send({ message: "you are not admin." })
        }

        req.user = decoded

        const session =sessionModel.findOne({token})

        if(!session ||session.expiresAt){
            return res.status(400).send({message:"Session expired or logged out."})
        }
        next();
    } catch (error) {
        return res.status(401).send({ message: "invalid  token", error })
    }
}


// use all person

async function authuser(req, res, next) {

    const to = req.headers.authorization;
    const token = to.substring(7);


    if (!token) {
        return res.status(401).send({ message: "you dont have token." })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_PRIVET_KEY);
        req.user = decoded;


        const session = await sessionModel.findOne({ token });

        if (!session || session.expiresAt < Date.now()) {
            return res.status(401).send({ message: "Session expired or logged out." });
        }

        next();


    } catch (error) {

        return res.status(401).send({ message: "token invalid", error })
    }

}



module.exports = { authAdmin, authuser }

