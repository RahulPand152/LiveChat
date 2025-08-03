import express from "express"

import {getAllUser, getMessage, sendMessage} from "../Controllers/message.controller.js"

import { isAuthentication } from "../middleware/auth.middleware.js"

const router = express.Router()


router.get("/users", isAuthentication, getAllUser)
router.get("/:id", isAuthentication, getMessage)
router.post("/send/:id", isAuthentication, sendMessage);

export default router;




