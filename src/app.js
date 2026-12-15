const express=require("express")
const cookiseparser=require("cookie-parser")
const routerauth=require("./routes/rout.auth")
const routeControler=require("./routes/route.category")
const routeProdect=require("./routes/route.prodect")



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



module.exports=app
