// step 10 create the auth routes
// Now that our Controller logic is ready, we need to connect it to an actual URL endpoint (like /api/auth/login).
// Create a new folder named routers inside src. Inside routers, create a file named authRoutes.js (src/routers/authRoutes.js).

import express from "express";
import { registerUser, loginUser } from "../controllers/authController.js";

const router = express.Router();//create a mini express app specifically for routing .it keeps our main app.js file clean.when somone sends POST request to /register, Express will run the registerUser function we built in controller.
router.post("/register", registerUser);
router.post("/login", loginUser);

export default router;