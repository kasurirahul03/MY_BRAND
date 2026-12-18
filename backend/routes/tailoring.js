import express from "express";
import mongoose from "mongoose";
import auth from "../middleware/authMiddleware.js";
import admin from "../middleware/adminMiddleware.js";
const spec={
 "Shirt":{
 "fits":["Slim","Regular","Relaxed","Oversized"],
 "fields":[
 ["Shoulder","Turn the shirt over. Measure straight between the two shoulder seams.",[91,59,209,59]],
 ["Chest width","Button the shirt. Measure from armpit to armpit across the front.",[91,122,209,122]],
 ["Total length","Measure from the high point beside the collar to the bottom hem.",[130,46,130,297]],
 ["Sleeve length","Measure along the upper edge from the shoulder seam to the cuff.",[209,59,267,151]],
 ["Waist width","Measure across the shirt halfway between the armpits and hem.",[94,208,206,208]],
 ["Hem width","Measure straight across the bottom edge from side to side.",[88,290,212,290]]
 ]},
 "Formal pants":{
 "fits":["Straight","Pencil","Bootcut","Balloon","Wide leg","Tapered"],
 "fields":[
 ["Waist width","Fasten the waistband, align the edges and measure straight across.",[86,38,214,38]],
 ["Hip width","Measure across the widest part of the seat below the waistband.",[75,86,225,86]],
 ["Front rise","Measure from the crotch seam up to the top of the front waistband.",[150,124,150,30]],
 ["Total length","Follow the outer seam from the top of the waistband to the hem.",[214,30,228,307]],
 ["Inseam","Follow the inside leg seam from the crotch to the hem.",[150,124,174,307]],
 ["Thigh width","Measure across one leg just below the crotch seam.",[76,137,148,137]],
 ["Knee width","Measure across one leg at the knee.",[76,216,137,216]],
 ["Leg opening","Measure across the bottom of one trouser leg.",[72,307,126,307]]
 ]}};
const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,required:true,index:true},key:String,
 name:String,phone:String,garment:String,fit:String,unit:String,
 measurements:[{label:String,value:Number,_id:false}],notes:String,
 status:{type:String,default:"Received"},reply:String
},{timestamps:true});
schema.index({user:1,key:1},{unique:true});
const Request=mongoose.model("TailoringRequest",schema);
const router=express.Router();
router.use(auth,(req,res,next)=>{res.set("Cache-Control","private, no-store");next()});
const handle=fn=>async(q,r)=>{
 try{await fn(q,r)}catch(e){r.status(e.code===11000?409:500).json({message:"Please refresh your requests before retrying."})}
};
const clean=(s,n)=>typeof s==="string"&&s.trim().length<=n?s.trim():"";
router.post("/",handle(async(q,r)=>{
 const b=q.body||{},g=spec[b.garment],name=clean(b.name,80),phone=clean(b.phone,25).replace(/[\s-]/g,""),notes=clean(b.notes,1200);
 const invalid=()=>r.status(400).json({message:"Check the fit, contact details and all measurements."});
 if(typeof b.garment!=="string"||!g?.fits?.includes(b.fit)||!["in","cm"].includes(b.unit)||!name||!notes||
 !/^(?:0|\+?91)?[6-9]\d{9}$/.test(phone)||typeof b.key!=="string"||!/^[a-z0-9-]{12,64}$/i.test(b.key))return invalid();
 const measurements=g.fields.map(([label])=>({label,value:b.values?.[label]}));
 if(measurements.some(({value:v})=>!Number.isFinite(v)||v<=0||v>(b.unit==="cm"?300:118.11)))return invalid();
 const id={user:q.user.userId,key:b.key};
 const row=await Request.findOneAndUpdate(id,{$setOnInsert:{...id,name,phone,notes,garment:b.garment,fit:b.fit,unit:b.unit,measurements}},{upsert:true,new:true});
 r.json(row);
}));
router.get("/mine",handle(async(q,r)=>r.json(await Request.find({user:q.user.userId}).sort("-createdAt"))));
router.get("/admin",admin,handle(async(q,r)=>r.json(await Request.find().sort("-createdAt"))));
router.patch("/admin/:id",admin,handle(async(q,r)=>{
 const status=q.body?.status,reply=clean(q.body?.reply,800);
 if(!["Reviewing","Need details","Quoted","Closed"].includes(status)||!reply||!mongoose.isValidObjectId(q.params.id))return r.sendStatus(400);
 const row=await Request.findByIdAndUpdate(q.params.id,{$set:{status,reply}},{new:true});
 if(!row)return r.sendStatus(404);
 r.json(row);
}));
export default router;
