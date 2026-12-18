import mongoose from "mongoose";
const schema=new mongoose.Schema({
 _id:String,kind:String,value:Number,min:Number,cap:Number,start:String,end:String,
 limit:Number,per:Number,first:Boolean,method:String,products:[String],categories:[String],
 active:Boolean,archived:{type:Boolean,default:false},version:{type:Number,default:0},serial:{type:Number,default:0}
},{timestamps:true});
export default mongoose.model("Coupon",schema);
