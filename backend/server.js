const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

require("dotenv").config({ path: "./backend/.env" });

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads",
express.static("backend/uploads"));

mongoose.connect(process.env.MONGO_URI)

.then(() => {

    console.log("MongoDB Connected");

})

.catch(err => console.log(err));

const storage = multer.diskStorage({

    destination:function(req,file,cb){

        cb(null,"backend/uploads");

    },

    filename:function(req,file,cb){

        cb(null,
        Date.now() +
        path.extname(file.originalname));

    }

});

const upload = multer({
    storage:storage
});

const reportSchema = new mongoose.Schema({

    itemName:String,
    description:String,
    location:String,
    category:String,
    image:String,
    reportDate:String,
    reportTime:String,

    status:{
        type:String,
        default:"Pending"
    },

    date:{
        type:Date,
        default:Date.now
    }

});

const Report =
mongoose.model("Report",reportSchema);

app.post("/report",
upload.single("image"),

async(req,res)=>{

    try{

        const report = new Report({

            itemName:req.body.itemName,
            description:req.body.description,
            location:req.body.location,
            category:req.body.category,
            image:req.file ?
            req.file.filename : "",
            reportDate:req.body.reportDate,
            reportTime:req.body.reportTime,

        });

        await report.save();

        res.send("Report Submitted");

    }

    catch(error){

        console.log(error);

        res.status(500)
        .send("Error submitting report");

    }

});

app.get("/reports", async(req,res)=>{

    const reports =
    await Report.find()
    .sort({date:-1});

    res.json(reports);

});

app.delete("/report/:id",

async(req,res)=>{

    await Report.findByIdAndDelete(
        req.params.id
    );

    res.send("Deleted");

});

app.put("/found/:id",

async(req,res)=>{

    await Report.findByIdAndUpdate(

        req.params.id,

        {
            category:"Found",
            status:"Claimed"
        }

    );

    res.send("Moved to Found");

});

app.listen(process.env.PORT,()=>{

    console.log("Server Running");

});
