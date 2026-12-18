import express from "express";
import mongoose from "mongoose";
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import auth from "../middleware/authMiddleware.js";
import admin from "../middleware/adminMiddleware.js";
import {quote} from "./paymentChecks.mjs";
import {settings,calculate,requireCoupon,normalizeCode,today} from "./couponRules.mjs";
const r=express.Router();
const lock=mongoose.model("CheckoutSerial",new mongoose.Schema({_id:String,n:Number}));
const activeOrders={orderStatus:{$ne:"cancelled"}};
const usage=code=>({...activeOrders,couponCode:code});
async function check(c,user,session){
 if(c.limit)requireCoupon(await Order.countDocuments(usage(c._id)).session(session)<c.limit,"Coupon fully claimed.");
 if(c.per)requireCoupon(await Order.countDocuments({...usage(c._id),user}).session(session)<c.per,"Your usage limit has been reached.");
 if(c.first)requireCoupon(!await Order.exists({user,...activeOrders}).session(session),"First order only. Check existing orders.");
}
export async function couponQuote(code,user,lines,products,base,method){
 const c=await Coupon.findById(normalizeCode(code)).lean();
 const amount=calculate(c,lines,products,base,method);
 await check(c,user,null);
 return {code:c._id,amount,version:c.version};
}
// Serialize purchases by customer and claims by code inside the order transaction.
export async function reserveCoupon(session,user,offer,lines,base,method){
 await lock.updateOne({_id:String(user)},{$inc:{n:1}},{session,upsert:true});
 if(!offer)return;
 const c=await Coupon.findOneAndUpdate({_id:offer.code,version:offer.version,active:true,archived:false},{$inc:{serial:1}},{session,new:true});
 requireCoupon(c,"Offer changed. Apply it again.");
 const products=await Product.find({_id:{$in:lines.map(i=>i.product)}}).session(session).lean();
 requireCoupon(quote(lines,products)===base&&calculate(c,lines,products,base,method)===offer.amount,"Cart changed. Refresh checkout.");
 await check(c,user,session);
}
const wrap=fn=>async(q,res)=>{
 res.set("Cache-Control","no-store");
 try{res.json(await fn(q))}catch(e){res.status(e.couponError?400:e.code===11000?409:500).json({message:e.couponError?e.message:e.code===11000?"Code already exists or was archived.":"Unable to process coupon."})}
};
r.use(auth);
r.post("/preview",wrap(async q=>{
 const {items,method,code}=q.body;
 requireCoupon(["cod","razorpay"].includes(method)&&Array.isArray(items)&&items.length&&items.length<=200&&items.every(i=>typeof i?.product==="string"&&/^[a-f0-9]{24}$/i.test(i.product)&&Number.isSafeInteger(i.quantity)&&i.quantity>0&&typeof i.size==="string"),"Check bag items.");
 const products=await Product.find({_id:{$in:items.map(i=>i.product)}}).lean();
 const base=quote(items,products);requireCoupon(base,"Check stock and price.");
 if(code!==undefined)return {...await couponQuote(code,q.user.userId,items,products,base,method),base};
 const offers=[];
 for(const c of await Coupon.find({active:true,archived:false}).lean()){
  try{
   const amount=calculate(c,items,products,base,method);
   await check(c,q.user.userId,null);
   offers.push({code:c._id,amount,end:c.end,base});
  }catch(e){if(!e.couponError)throw e}
 }
 return offers.sort((a,b)=>b.amount-a.amount);
}));
r.use("/admin",admin);
r.get("/admin",wrap(async()=>{
 const coupons=await Coupon.find({archived:false}).sort("-createdAt").lean();
 const stats=await Order.aggregate([{$match:{...activeOrders,couponCode:{$type:"string"}}},{$group:{_id:"$couponCode",used:{$sum:1},held:{$sum:{$cond:[{$eq:["$orderStatus","pending"]},1,0]}}}}]);
 const products=await Product.find({}).select("name category").lean();
 return {today:today(),products,coupons:coupons.map(c=>({...c,...stats.find(s=>s._id===c._id)}))};
}));
r.post("/admin",wrap(q=>Coupon.create({_id:normalizeCode(q.body.code),...settings(q.body)})));
async function update(q,patch){
 const row=await Coupon.findOneAndUpdate({_id:normalizeCode(q.params.code),archived:false,version:Number(q.body.version)},{$set:patch,$inc:{version:1}},{new:true});
 requireCoupon(row,"Coupon changed. Refresh first.");return row;
}
r.put("/admin/:code",wrap(q=>update(q,settings(q.body))));
r.delete("/admin/:code",wrap(q=>update(q,{active:false,archived:true})));
export default r;
