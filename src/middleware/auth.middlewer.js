const jwt = require("jsonwebtoken")
const sessionModel = require("../model/session.model")

// /onliy use admin

async function authAdmin(req, res, next) {
    try {
        if (req.user.role !== "admin") {
            return res.status(401).send({ message: "you are not admin." });
        }
        next();
    } catch (error) {
        return res.status(500).send({ message: "internel error", error });
    }
}


// use all person

async function authuser(req, res, next) {

    const to = req.headers.authorization;
    const token = to.substring(7);


    if (!to) {
        return res.status(401).send({ message: "you dont have token." })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_PRIVET_KEY);
        req.user = decoded;
        req.token=token;

        // session check (token valid che ke nay /expariy
        //  che ke nay te chack kare)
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

