const express=require("express")
const cookiseparser=require("cookie-parser")
const routerauth=require("./routes/rout.auth")
const routeControler=require("./routes/route.category")
const routeProdect=require("./routes/route.prodect")
const routerOder=require("./routes/oder.routes")
const routerPayment=require("./routes/payment.routes")



const app=express();
app.use(express.json())
app.use(cookiseparser())
app.use(express.static("public"))
app.use((req, res, next) => {
    if (!req.body) req.body = {};
    next();
});


app.use("/api/auth",routerauth)

//category
app.use("/api/cat",routeControler)

//prodect
app.use("/api/pro",routeProdect)

app.use("/api/oder",routerOder)

//payment
app.use("/api/payment",routerPayment)



module.exports=app
