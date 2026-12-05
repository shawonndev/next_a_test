import jwt from "jsonwebtoken";
import pool from "../../config/db";
import config from "../../config/env";
import bcrypt from "bcrypt"
import AppError from "../../utils/AppError";

const signupUserIntoDB=async(payLoad:any)=>{

    const {name,email,password,role}=payLoad

    if(!payLoad || (!name && !email && !password)){
        
        
     throw new AppError(400, "Validation failure")
    }

    const hashPassword=await bcrypt.hash(password,10)

    const result= await pool.query(`
        INSERT INTO  users(name,email,password,role) VALUES ($1,$2,$3,$4) RETURNING id,name,email,role,created_at,updated_at
        `,[name,email,hashPassword,role || 'attendee'])

    return result.rows[0]

}
 

const loginUserIntoDB=async(payLoad:any)=>{

    const {email,password}=payLoad

    const user=await pool.query(`
        SELECT * FROM users WHERE email=$1
        `,[email])
    
    if(user.rowCount===0){throw new AppError(401, "invalid email or password");  }

   
    

    const matchPass=await bcrypt.compare(password,user.rows[0].password)
    if(!matchPass){throw new AppError(401, "invalid email or password");  }

    const jwtPayload={
        id:user.rows[0].id,
        role:user.rows[0].role,
    }
    const token=jwt.sign(jwtPayload,config.JWT_SECRET,{
        expiresIn:config.JWT_EXPIRES_IN
    })

    return {token,user:{   id:user.rows[0].id, name:user.rows[0].name, email:user.rows[0].email,
        role:user.rows[0].role,}}
}

export const authService={
    signupUserIntoDB,
    loginUserIntoDB,

}