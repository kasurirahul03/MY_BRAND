import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import auth from "../middleware/authMiddleware.js";

const schema = new mongoose.Schema({
  user: {type:mongoose.Schema.Types.ObjectId, required:true},
  product: {type:mongoose.Schema.Types.ObjectId, required:true}
}, {timestamps:true});
schema.index({user:1,product:1},{unique:true});
const Like = mongoose.models.AeliteLike || mongoose.model("AeliteLike",schema);
const router = express.Router();
const valid = s => typeof s === "string" && /^[0-9a-f]{24}$/i.test(s);
router.use((req,res,next)=>{res.set("Cache-Control","private, no-store"); next();});
router.post("/products", async (req,res)=>{
  const ids=req.body?.ids;
  if (!Array.isArray(ids) || ids.length>50 || !ids.every(valid)) return res.sendStatus(400);
  try {
    const products=await Product.find({_id:{$in:ids},isActive:true})
      .select("name images category price oldPrice badge stock").lean();
    res.json(products);
  } catch {res.sendStatus(503);}
});
router.use(auth);
router.get("/",async(req,res)=>{
  try {
    const list=await Like.find({user:req.user.userId}).sort({createdAt:-1}).select("product").lean();
    res.json(list.map(row=>row.product));
  } catch {res.sendStatus(503);}
});
router.put("/:id",async(req,res)=>{
  if (!valid(req.params.id)) return res.sendStatus(400);
  try {
    const filter={user:req.user.userId,product:req.params.id};
    if (!await Product.exists({_id:filter.product,isActive:true})) return res.sendStatus(404);
    await Like.updateOne(filter,{$setOnInsert:filter},{upsert:true});
    res.sendStatus(204);
  } catch(e){res.sendStatus(e.code===11000?204:503);}
});
router.delete("/:id",async(req,res)=>{
  if (!valid(req.params.id)) return res.sendStatus(400);
  try {
    await Like.deleteOne({user:req.user.userId,product:req.params.id});
    res.sendStatus(204);
  } catch {res.sendStatus(503);}
});
export default router;
