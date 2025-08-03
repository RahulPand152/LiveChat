import jwt from "jsonwebtoken"

import { catchAsyncError } from "./catchAsyncError.middleware.js"
import User from "../models/User.Model.js";


export const isAuthentication = catchAsyncError(async (req, res, next) =>{

    const {Token} = req.cookies;
    if(!Token){
        return res.status(401).json({
            success: false,
            message: "User not authentication. Please sign in."
        })};

        const decoded = jwt.verify(Token, process.env.JWT_SECRET_KEY)

        if(!decoded){
            return res.status(500).json({
                success: false,
                message: "token  not verified . please sign in again"
            })};

            const user =  await User.findById(decoded.id);
            req.user = user;
            next();
})