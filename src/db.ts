import mongoose, { model, Schema } from "mongoose";
mongoose.connect("mongodb://localhost:27017/Second-Brain")
const UserSchema = new Schema({
    username: {type: String, unique:true },
    password: {type: String}
});

export const UserModel = model("User", UserSchema);



const ContentSchema = new Schema({
    title: String,
    link: String,
    type: String,
    tag:[{type: mongoose.Types.ObjectId, ref: 'Tag'}],
    userId:{type: mongoose.Types.ObjectId, ref: 'User', require: true},
});

export const ContentModel = model("Content", ContentSchema);


const LinkSchema = new Schema({
    hash: String,
    userId:{type: mongoose.Types.ObjectId, ref: 'User', require: true, unique:true},
});

export const LinkModel = model("Link", LinkSchema);






