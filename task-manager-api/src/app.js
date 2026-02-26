import express from "express";



const app = express();

//midleware
//allowss us to parse json data in the request body

app.use(express.json());


//Routes
// app.use("/api/tasks", taskRoutes);
// app.use("/api/auth", authRoutes);

export default app;