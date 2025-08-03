
import {catchAsyncError} from "../middleware/catchAsyncError.middleware.js"
import User from "../models/User.Model.js";

import { generateJWTToken } from "../utiles/jwtToken.js";
import { v2 as cloudinary } from 'cloudinary'

export const signup= catchAsyncError(async (req, res, next) =>{

    const {fullName, email, password} = req.body;
    
     const avatar =  req?.files?.avatar;

    if(!fullName || !email || !password){
        return res.status(400).json({
            success: false,
            message: "Please provide completed details."
        })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!emailRegex.test(email)){
        return res.status(400).json({
            success: false,
            message: "Invalid Email formate."
        })};

    if(password.length < 8){
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long",
        })};


        const isEmailAlreadyUsed = await User.findOne({email});

        if(isEmailAlreadyUsed){
            return res.status(400).json({
            success: false,
            message: "email is already registered",
        })};


         const avatarCreate = await cloudinary.uploader.upload(avatar.tempFilePath, {
                folder: "Chat-App",
                transformation: [
                    {width: 300, height: 300, crop: "limit"},
                    {quality: "auto"},
                    {fetch_format: "auto"},
                ],
            })

        


        const user = await User.create({
            fullName,
            email, 
            password,
            avatar:{
                public_id: avatarCreate.public_id,
                url: avatarCreate.secure_url, 
            }
        })

        

        generateJWTToken(user, "User registered successfully", 201, res)
});

export const signin= catchAsyncError(async (req, res, next) =>{

    const {email, password} = req.body

    if(!email || !password) {
         return res.status(400).json({
            success: false,
            message: "Please provide email and password"
         }) };

          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!emailRegex.test(email)){
        return res.status(400).json({
            success: false,
            message: "Invalid Email formate."
        })};

        const user = await User.findOne({email});

        if(!user){
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            })
        }

        const isPasswordValid = await user.isPasswordCorrect(password);

        if(!isPasswordValid){
            return res.status(400).json({
                success: false,
                message: "Invalid credentials"
            })};

            generateJWTToken(user, "User logged in successfully", 200, res)


});

export const signout= catchAsyncError(async (req, res, next) =>{

    res.status(200).cookie("Token", "",{
        httpOnly: true,
        maxAge: 0,
        sameSite: "strict",
        secure: process.env.NODE_ENV !== "development" ? true : false
    }).json({
        success: true,
        message: "user logout successfully .",
        
    })
});

export const getUser= catchAsyncError(async (req, res, next) =>{

   // const user = await User.findById(req.user._id);
   const user = req.user;
      res.status(200).json({
        success: true,
        user
    })
});

export const updateProfile= catchAsyncError(async (req, res, next) =>{


    const {fullName, email} = req.body;

    if(fullName?.trim().length ===0 || email?.trim().length===0){
        return res.status(400).json({
            success: false,
            message: "fillName and email can't be empty"
        })
    }

    const avatar =  req.files?.avatar;

    let cloudinaryResponse = {}
    if(avatar){

        try {
            const oldAvatarPublicId = req.user?.avatar?.public_id;
            if(oldAvatarPublicId && oldAvatarPublicId.length> 0){

                await cloudinary.v2.uploader.destroy(oldAvatarPublicId)
            }

            cloudinaryResponse = await cloudinary.uploader.upload(avatar.tempFilePath, {
                folder: "Chat-App",
                transformation: [
                    {width: 300, height: 300, crop: "limit"},
                    {quality: "auto"},
                    {fetch_format: "auto"},
                ],
            })

        } catch (error) {
            console.error("cloudinary upload error", error)
            return res.status(500).json({
                success: false,
                message: "Failed to upload avatar. Please try again later."
            })
            
        }
    }

    let data = {
        fullName, email
    };

    if(avatar && cloudinaryResponse?.public_id && cloudinaryResponse?.secure_url){
        data.avatar= {
            public_id: cloudinaryResponse.public_id,
            url: cloudinaryResponse.secure_url
        };
    }

    let user = await User.findByIdAndUpdate(req.user._id, data, {
        new: true,
        runValidators: true,
    })

    res.status(200).json({
        success: true,
        message: "profile update successfully", 
        user,
    });

});