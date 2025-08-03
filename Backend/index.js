import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import connectDB from "./database/db.js";
import fileUpload from "express-fileupload";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.routes.js"
import messageRouter from "./routes/message.route.js"
import { v2 as cloudinary } from 'cloudinary'
import http from "http"
import { initSocket } from "./utiles/socket.js";
const app = express();

dotenv.config({})

app.use(cors({
    origin: [process.env.FRONTED_URL],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"]
}))

app.use(cookieParser());
app.use(express.json())
app.use(express.urlencoded({extended: true}))


//middlesware
app.use(
    fileUpload({
        useTempFiles: true,
        tempFileDir: "./temp/",
    })
);

//Cloudinary config
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET
});

//Routes

app.use("/api/v1/user", userRouter)
app.use("/api/v1/message", messageRouter)


connectDB()

const server = http.createServer(app);
initSocket(server)


try {
    server.listen(process.env.PORT, ()=>
   console.log(`server is  running on port ${process.env.PORT}`))

} catch (error) {

    console.error("server errror", error)
    
}


// .then(() =>server.listen(process.env.PORT, ()=>
//     console.log(`server running on port ${process.env.PORT}`)
//         ))
// .catch(err => console.error(err))