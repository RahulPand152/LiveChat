import { catchAsyncError } from "../middleware/catchAsyncError.middleware.js";
import User from "../models/User.Model.js";
import { Message } from "../models/message.model.js";
import { v2 as cloudinary } from 'cloudinary'
import { getReceiverSocketId, io } from "../utiles/socket.js";

export const getAllUser = catchAsyncError(async( req, res, next )=>{

    const user = req.user;
    const filteredUsers =  await User.find({ _id: {$ne: user}}).select("-password");

    res.status(200).json({
        success: true,
        users: filteredUsers
    })
});

export const getMessage = catchAsyncError(async( req, res, next )=>{

    const receiverId = req.params.id;

    const myId = req.user._id;

    const receiver = await User.findById(receiverId);

    if(!receiver){
        return res.status(400).json({
            success: false,
            message: "Receiver Id Invalid."
        })
    }

    const messages =  await Message.find({
        $or: [
            {senderId: myId, receiveId: receiverId},
            {senderId: receiverId, receiveId: myId}
        ]
    }).sort({ createdAt: 1})

    res.status(200).json({
        success: true,
        messages,
    })
});

export const sendMessage = catchAsyncError(async( req, res, next )=>{

    const { text} = req.body

    const media = req?.files?.media;

    const {id: receiveId} = req.params

    const senderId = req.user._id

     const receiver = await User.findById(receiverId);

    if(!receiver){
        return res.status(400).json({
            success: false,
            message: "Receiver Id Invalid."
        })
    }

    const sanitized = text?.trim() || "";

    if(!sanitized && !media){
        return res.status(400).json({
            success: false,
            message: "Cannot send empty message",
        })
    }


    let mediaUrl = "";

     if(media){
     try {
        
   
        const uploadResponse =  await cloudinary.uploader.upload(media.tempFilePath, {
            resource_type: "auto",
            folder: "ChatAppMedia", //auto detecy image/video
            transformation:[
                {width: 1000, height: 1000, crop: "limit"},
                {quality: "auto"},
                {fetch_format: "auto"},
            ],
        })

        mediaUrl = uploadResponse?.secure_url
    
        
     } catch (error) {
       console.error("cloudinary upload error", error)
            return res.status(500).json({
                success: false,
                message: "Failed to upload media. Please try again later."
            })
     }
    }


    const newMessage = await Message.create({
        senderId,
        receiveId,
        text: sanitized,
        media: mediaUrl
    })

    const receiverSocketId = getReceiverSocketId(receiveId);

    if(receiverSocketId){
        io.to(receiverSocketId).emit("newMessage", newMessage)
    }

    res.status(201).json(newMessage)

    
});