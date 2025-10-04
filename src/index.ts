import express from "express";
import jwt from "jsonwebtoken";
import { ContentModel, LinkModel, UserModel } from "./db.js";
import { JWT_secret } from "./config.js";
import { userMiddleware } from "./middleware.js";
import { random } from "./utils.js";
import cors from "cors";
const app = express()
app.use(express.json());
app.use(cors());
app.post("/signup", async (req, res) => {
    // todo:- add zod validation, hash the password, add status codes and edge cases if user exist then throw error
  const { username, password } = req.body;

  try {
    await UserModel.create({ username, password });

    res.status(200).json({
      message: "You have signed up successfully!"
    });
  } catch (error) {
      res.status(409).json({
        message: "Username already exists!"
      })
  }
});


app.post("/signin", async(req, res)=>{
    const { username, password } = req.body;
    const existingUser= await UserModel.findOne({
        username,
        password
    })
    if(existingUser){
        const token = jwt.sign({
            id: existingUser._id
        }, JWT_secret)

        res.status(200).json({
            token
        })
    }else{
        res.status(403).json({
            message:"invaild input!"
        })
    }

});


app.post("/content", userMiddleware,async(req, res)=>{
    const {title, link,type} = req.body;
    await ContentModel.create({
        title,
        link,
        type,
        //@ts-ignore
        userId: req.userId,
        tag:[]
    })
    res.status(200).json({
        message: "content added!"
    })

    
});


app.get("/content",userMiddleware,async(req, res)=>{
    // @ts-ignore
    const userId= req.userId;
    const content= await ContentModel.find({
        userId:userId
    }).select("-_id -userId")
    
    res.status(200).json({
        content
    })
});


app.delete("/content",userMiddleware,async(req, res)=>{
    const contentId= req.body.contentId;
    await ContentModel.deleteMany({
        _Id: contentId,
        // @ts-ignore
        userId: req.userId
    })
    res.json({
        message:"content deleted!"
    })
});


app.post("/share",userMiddleware, async(req, res)=>{
    const {share}= req.body;
    if(share){
        const existingLink= await LinkModel.findOne({
            // @ts-ignore
            userId:req.userId,
        })
        if (existingLink) {
            res.json({
                message: existingLink.hash
            })      
            return     
        }
        
        
        const hash= random(10);
       await LinkModel.create({
            // @ts-ignore
            userId:req.userId,
            hash: hash

        })
        res.json({
        link: hash
    })



    }else{
       await LinkModel.deleteOne({
            // @ts-ignore
            userId:req.userId,
        })
            res.json({
        message:"link removed"
    })

    }

});


app.get("/:sharelink", async(req, res)=>{
    const hash= req.params.sharelink;
    const link = await LinkModel.findOne({
        hash
    })

    if (!link) {
        res.status(411).json({
            message:"invalid input"
        })
        return;
    }

    const content= await ContentModel.find({
        userId: link.userId
    })  
    const user= await UserModel.findOne({
        _id: link.userId
    })
    if (!user) {
        res.status(411).json({
            message:"user not found"
        })
        return;
    }

    res.json({
        username: user.username,
        content:content
    })

});



app.listen(3000);


