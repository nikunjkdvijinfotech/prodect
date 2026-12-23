const userModel = require("../model/user.model")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const crypto = require("crypto")
const sessionModel = require("../model/session.model")
const mongoose = require("mongoose")
const { decode } = require("punycode")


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
    // access token...............

    const token = jwt.sign({
        id: user._id,
        role: user.role
    }, process.env.JWT_PRIVET_KEY,
        { expiresIn: "1d" }
    );

    // JWT_REFRESH_KEY..............

    const refreshtoken = jwt.sign({
        id: user._id,
        role: user.role,
    }, process.env.JWT_REFRESH_KEY,
        { expiresIn: "7d" }
    );

    await sessionModel.create({
        userid: user._id,
        token: token,
        refreshToken: refreshtoken,
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
    })

    //  res.cookise.tpken

    return res.status(200).send({ message: "login ", token, refreshtoken })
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
        const user = await userModel.findById(req.user.id).select("-password -otp -resetOtpExpire -resetToken");

        if (!user) {
            return res.status(404).send({ message: "user not found" })
        }

        res.status(200).send({ user });


    } catch (error) {
        return res.status(500).send({ message: "server error...", error })
    }
}

//forgatepassword

async function forgatePasword(req, res) {
    try {
        const { email } = req.body || {};
        if (!email) {
            return res.status(400).send({ message: "Email is  required." })
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(200).send({ message: "If this email is registered, OTP has been sent." });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        user.otp = otp;
        user.resetOtpExpire = Date.now() + 5 * 60 * 1000;
        await user.save();

        return res.status(200).send({ message: "If this email is registered, OTP has been sent.", otp });

    } catch (error) {
        return res.status(500).send({ message: "internol error.", error })
    }
}

//veriyfy OTP

async function verifyotp(req, res) {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).send({ message: "email and otp require." })
        }
        const user = await userModel.findOne({ email })
        if (!user) {
            return res.status(404).send({ message: "user not found.;" })
        }

        if (user.otp !== String(otp)) {
            return res.status(400).send({ message: " invalid OTP." })
        }
        if (user.resetOtpExpire < Date.now()) {
            return res.status(400).send({ message: "OTP expired." })
        }

        const resetToken = jwt.sign({
            id: user._id,
            purpose: "reset-password"
        }, process.env.JWT_PRIVET_KEY, { expiresIn: "5m" })

        user.otp = undefined;
        user.resetOtpExpire = undefined;
        user.resetToken = resetToken;
        await user.save();

        return res.status(200).send({ message: "Otp verified", resetToken });

    }
    catch (error) {
        return res.status(500).send({ message: "internol error", error })
    }
}

//change password
async function changePassword(req, res) {
    try {
        const { token } = req.body || {};
        if (!token) {
            return res.status(400).send({ message: "token require." });
        }



        const decoded = jwt.verify(token, process.env.JWT_PRIVET_KEY);

        if (decoded.purpose !== "reset-password") {
            return res.status(401).send({ message: "Invalid reset token." });
        }




        const { newpassword } = req.body
        if (!newpassword) {
            return res.status(400).send({ message: "password require." });
        }

        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.status(404).send({ message: "user not found." });
        }

        if (user.resetToken !== token) {// chack ,not use second time
            return res.status(400).send({ message: "token already use." });
        }

        user.password = await bcrypt.hash(newpassword, 10);
        user.resetToken = undefined;
        await user.save();

        return res.status(200).send({ message: "password change successfully!" });
    } catch (error) {
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).send({ message: "Invalid or expired token." });
        }
        return res.status(500).send({ message: "internol error.", error });
    }
}

//logout

async function logout(req, res) {

    try {
        const { sessionid, } = req.body
        let query;
        if (sessionid) {
            query = { _id: sessionid, userid: req.user.id }
        }
        else {
            query = { token: req.token };
        }

        const deleted = await sessionModel.findOneAndDelete(query);
        if (!deleted) {
            return res.status(404).send({ message: "session not found." })
        }
        return res.status(200).send({ message: "session deleted." })

    } catch (error) {
        return res.status(500).send({ message: "internel error", error })

    }
}

//get  refresh token
async function getrefreshToken(req, res) {
    const { refreshtoken } = req.body;

    try {

        if (!refreshtoken) {
            return res.status(401).send({ message: "refresToken  isrequired." })
        }
        const decoded = jwt.verify(refreshtoken, process.env.JWT_REFRESH_KEY)

         const session = await sessionModel.findOne({
            refreshToken: refreshtoken,
            userid: decoded.id
        })

        if (!session || session.expiresAt < Date.now()) {
            return res.status(401).send({ message: "Session expired or logged out." })
        }


        const newToken = jwt.sign({
            id: decoded.id,
            role: decoded.role
        }, process.env.JWT_PRIVET_KEY, { expiresIn: "1d" })
        session.token = newToken;
        await session.save()


        return res.status(200).send({ message: "token created sucsessfully...", token: newToken })

    } catch (error) {
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).send({ message: "Invalid or expired refresh token." })
        }
        return res.status(500).send({ message: "internel error." })
    }
}




module.exports = { registerAdmin, userLogin, ragisteruser, updatePassword, profile, forgatePasword, verifyotp, changePassword, logout, getrefreshToken }