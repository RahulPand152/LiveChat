import express from "express"
import {getUser, signin, signout, signup, updateProfile} from "../Controllers/user.controller.js"
import { isAuthentication } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/sign-up", signup);
router.post("/sign-in", signin);
 router.get("/sign-out",isAuthentication, signout);
 router.get("/me",isAuthentication, getUser)
 router.put("/update-profile",isAuthentication, updateProfile);





export default router;