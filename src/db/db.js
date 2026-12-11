const mongoose=require("mongoose")



async function connectDB(){
    try {
        await mongoose.connect(process.env.MONGOOSE_PRAVI_KEY)
        console.log("database connected.z");
        
    } catch (error) {
         console.log("database conaction error",error);
         
    }
 
}


module.exports=connectDB