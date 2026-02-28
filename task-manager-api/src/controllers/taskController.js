import Task from "../models/Task.js";

// @desc    Create a new task
// @route   POST /api/tasks
export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: "Please add a title and description" });
    }
    // Create the task and attach the logged-in user's ID
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      user: req.user.id, // This comes from our authMiddleware!
    //   Thanks to our protect middleware, by the time this code runs, Express knows exactly who is logged in. We attach their database ID to the user field of the new task.
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc    Get all tasks for the logged-in user
// @route   GET /api/tasks
export const getTasks = async (req, res) => {
  try {
    // Only fetch tasks where the 'user' field matches the currently logged-in user
    const tasks = await Task.find({ user: req.user.id });
    // When fetching tasks, we pass an object to .find(). This tells Mongoose, "Don't just give me every task in the database. Give me only the tasks that belong to this specific user."This is how we ensure User A never sees User B's tasks!
    
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// @desc  Get a single task
//@route   Get /api/tasks/:id
export const getTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        // why params used?

        if(!task) {
            return res.status(404).json ( { 
                message : "Task not found"
            });
        }
        //make sure the logged-in user owns this task
        if(task.user.toString() !== req.user.id ){
            return res.status(401).json ( {
                message : "Not authroized to access this task"
            });
        }

        res.status(200).json(task);

    } catch (error) {
        res.status(500).json( { 
            message : error.message
        });
    }
};


// @desc   Update a task
// @route  Put  /api /tasks/:id
export const updateTask = async(req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if(!task){
            return res.status(400).json({
                message : "task not found"
            });
        }
        //make sure the logged-in user owns this task
        if(task.user.toString() !== req.user.id ) {
            return res.status(401).json({
                message : "Not authorized to update this task"
            });
        }

        //update the task . {new : true } tell mongoose to return the UPDATE task, not the old one.

        const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators : true, //Ensures the new data still follows our Schema rules
        });

        res.status(200).json(updatedTask);
    } catch (error) {
        res.status(500).json({
            message : error.message
        });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    // Make sure the logged-in user owns this task
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized to delete this task" });
    }
    // Delete the task from the database
    await task.deleteOne();
    res.status(200).json({ id: req.params.id, message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// *** point 
// req.params.id: When a user makes a request like GET /api/tasks/12345, Express puts 12345 inside req.params.id. We use this ID to find the task in the database.
// task.user.toString() !== req.user.id: This is a crucial security check! Even if someone finds out the ID of a task, they cannot view, update, or delete it unless that task's user field matches their own logged-in ID. (We use .toString() because MongoDB ObjectIDs are technically objects, not simple strings).