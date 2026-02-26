// A "Controller" contains the actual logic for our routes (like what happens when a user tries to log in).

import User from "../models/user.js";
import jwt from "jsonwebtoken";

//Helper function to generate a JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expressIn: "30d",
    });
};

// @desc Register new user
// @route POST /api/auth/register

export const registerUser = async (req, res) => {
    try {
        //req.body: This contains the data the user sends us from Postman/Frontend (name, email, password).
        const { name, email, password } = req.body;

        //check if user did not provide all fields
        if(!name || !email || !password){
            return res.status(400).json( { message : "Please add all fields" });
        }

        // check if user already exists
        //Go to User collection --find ONE document where email matches-- find() give Returns: array of users -- since email is unique -- we use findOne() -- return single object or null

        const  userExists = await User.findOne ( { email });
        if(userExists){
            return res.status(400).json( { message: "User already exists "});
        }


        //create the user
        // (this triggers the pre-save hook in the user models )
        const user = await User.create({
            name,
            email,
            password,
        });
        if(user) {
            //// 4. Send back success response with a token
            res.status(201).json ( {
                _id : user.id,
                name : user.name,
                email : user.email,
                token : generateToken ( user._id), //generateToken: This creates a JSON Web Token (JWT). We sign it using a secret key (from .env) and the user's ID. This token acts like a "digital ID card" for the user.
            });
        } else { 
            res.status(400).json ( {
                message : "Invalid user data"
            });
        }


    } catch (error) {
        res.status(500).json( { message : error.message });
    }
};

// step 9 add login logic in authcontroller.js

export const loginUser = async (req, res) => {
    try {
        const { email , password } = req.body;
        //1.check user did not provide all fields
        if (!email || !password) {
            return res.status(400).json( { message: " Please add all fields"});
        }

        //2. check to see if the user exists
        // we must use `.select("+password")` because we hide it by default in the model
        // ******.select("+password"): Remember when we put select: false on the password field in the User model? Because of this, User.findOne() won't return the password normally. But to login, we need the password! So we tell Mongoose explicitly: "Give me the user, AND include the password just this once."
        const user = await User.findOne( { email }).select("+password");

        //3. check if user exists and if the password matches using our custom method
        // ****user.matchPassword(password): This calls the custom function we attached to the userSchema earlier to compare the hashed password.

        if(user && (await user.matchPassword(password))) {
            res.json({
                _id: user.id,
                name : user.name,
                email : user.email,
                token : generateToken(user._id),
            });

        } else {
            res.status(401).json( { message: "Invalid email or  password" });
        }
    } catch (error) {
        res.status(500).json( { message : error.message });
    }
};