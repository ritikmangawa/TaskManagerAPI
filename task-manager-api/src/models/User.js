import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "please add a name"]
    },
    email : {
        type: String,
        required: [true, "please add an email"],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "please add a valid email",
        ],
    },
    password: {
        type: String,
        required: [true, "please add a password"],
        minlength: 6,
        select: false, //don't return the password when querying user by default
    },
    role : {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
}, {
    timestamps : true, 
}
);

//hash password before saving to the database
userSchema.pre("save", async function (next) {
    //if the password has not been modified , move on 
    if(!this.isModified("password")) {
        next();
    }
    // generate a 'salt' - random data added to the password before hashing
    const salt = await bcrypt.genSalt(10);
    //hash the password with the salt
    this.password = await bcrypt.hash(this.password, salt);
});

// Mehtod to check if entered password matches the hashed password in the database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);  


