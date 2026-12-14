const userModel = require("../model/user.model")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const crypto = require("crypto")

// registerAdmin

async function registerAdmin(req, res) {

    const { username, email, password, phone, status = "true" } = req.body

    const isUseralredayExists = await userModel.findOne({
        $or: [
            { name: username },
            { email }
        ]
    })

    if (isUseralredayExists) {
        return res.status(401).json({ message: "user alredy existes." })
    }

    const has = await bcrypt.hash(password, 10)


    const user = await userModel.create({
        name: username,
        email,
        phone,
        password: has,
        role: "admin",
        status

    })
    const token = jwt.sign({
        id: user._id,
        role: user.role,
    }, process.env.JWT_PRIVET_KEY)



    res.status(200).send({
        message: "successfully create.",
        user: {
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
        }, token
    })
}

// user ragisteruser

async function ragisteruser(req, res) {

    const { username, email, password, role = "user", phone, status = "true" } = req.body

    const isUseralreday = await userModel.findOne({
        $or: [
            { name: username },
            { email },
        ]
    })

    if (isUseralreday) {
        return res.status(401).send({ message: "account already exist" })

    }

    const has = await bcrypt.hash(password, 10)
    const user = await userModel.create({
        name: username,
        email,
        phone,
        password: has,
        role,
        status
    })

    const token = jwt.sign({
        id: user._id,
        role: user.role,
    }, process.env.JWT_PRIVET_KEY)



    res.status(200).send({
        message: "user successfully create.",
        user: {
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
        }, token
    })
}

//userlogin


async function userLogin(req, res) {

    const { username, email, password } = req.body;

    const user = await userModel.findOne({
        $or: [
            { name: username },
            { email }
        ]
    })
    if (!user) {
        return res.status(401).send({ message: "you dont have account." })
    }

    const ispassword = await bcrypt.compare(password, user.password);

    if (!ispassword) {
        return res.status(401).send({
            message: "invalid password"
        })
    }
    const token = jwt.sign({
        id: user._id,
        role: user.role
    }, process.env.JWT_PRIVET_KEY)

    //  res.cookise.tpken


    return res.status(200).send({ message: "login ", token })
}


//update password

async function updatePassword(req, res) {
    try {
        const { oldPassword, newpassword } = req.body

        if (!oldPassword || !newpassword) {
            return res.status(400).send({
                message: " required old and new password."
            })
        }
        const user = await userModel.findById(req.user.id);

        if (!user) {
            return res.status(404).send({ message: "user not found." })
        }

        const passworcompare = await bcrypt.compare(oldPassword, user.password);

        if (!passworcompare) {
            return res.status(401).send({ message: "pasword incorrect..." })
        }


        user.password = await bcrypt.hash(newpassword, 10)
        await user.save();

        return res.status(200).send({ message: " password update." })

    } catch (error) {
        return res.status(500).send({ message: "internal server error..." })
    }


}

//  watch profile

async function profile(req, res) {

    try {
        const user = await userModel.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).send({ message: "user not found" })
        }

        res.status(200).send({ user });


    } catch (error) {
        return res.status(500).send({ message: "server error...", error })
    }
}






async function forgatePasword(req, res) {
    const { email } = req.body;


    try {
        if (!email) {
            return res.status(400).send({ message: "Email is  required." })
        }

        const user = userModel.findOne({ email });
        if (!user) {
            return res.status(404).send({ message: "user not found." })
        }


        const otp = crypto.randomInt(100000, 100000).toString()
        user.resetOtpExpire = Date.now() + 5 * 60 * 1000;
        await user.save

        return res.status(200).send({ message: "otp successfully send.", otp })

    } catch (error) {
        return res.status(500).send({ message: "internol error.", error })
    }
}

async function verifyotp(req,res) {
 
    
}


module.exports = { registerAdmin, userLogin, ragisteruser, updatePassword,forgatePasword,verifyotp }
