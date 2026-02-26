import mongoose from "mongoose";

const taskSchema = new mongoose.Schema( 
    {
        title : {
            type : String,
            required: [true, "Please add a title"],
            trim : true,
            maxlength : [50, "Title can not be more than 50 characters"]
        },
        description : {
            type : String,
            required: [true, "please add a description"],
            maxlength : [500, "Description can not be more than 500 characters"],
        },
        status : {
            type : String,
            enum: ["pending", "in-progress", "completed"],
            default : "pending",
        },
        priority : {
            type : String,
            enum: ["low", "medium", "high"],
            default: "low",
        },
        dueDate : {
            type : Date,
        },
        user : {
            type : mongoose.Schema.ObjectId, //connects this task to a user ID
            ref : "User", // the name of the model we are referencing 
            required : true,
        },

    },
    {timestamps : true}//automatically adds created and updatedAt fields
);

export default mongoose.model("Task", taskSchema);