import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const LoginSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    password:{
        required:true,
        type:String
    }
});
const Person=mongoose.model('Person',LoginSchema);
export default Person;