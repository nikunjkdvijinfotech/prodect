const jwt = require("jsonwebtoken")


// /onliy use admin

async function authAdmin(req, res, next) {
    const tokoon = req.headers.authorization;
    const token = tokoon.substring(7);

    if (!token) {
        return res.status(401).send({ message: "you are not admin,so you can't create account" })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_PRIVET_KEY)
        if (decoded.role !== "admin") {
            return res.status(401).send({ message: "you are not admin." })
        }

        req.user = decoded
        next();
    } catch (error) {
        return res.status(401).send({ message: "invalid  token", error })
    }
}


// use all person

async function authuser(req, res, next) {

    const to=req.headers.authorization;
    const token=to.substring(7);


    if(!token){
        return res.status(401).send({message:"uou dont have account."})
    }

    try {

     const decoded =jwt.verify(token,process.env.JWT_PRIVET_KEY)   ;
     req.user=decoded;
     next();

        
    } catch (error) {
        
        return res.status(401).send({message:"token invalid",error})
    }

}    
    module.exports = { authAdmin, authuser }
    
    