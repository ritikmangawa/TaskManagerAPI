import jwt from "jsonwebtoken";
import User from "../models/user.js"; // Note: your file is named User.js (or user.js from the filesystem rename earlier), make sure capitalization matches your actual file name!

export const protect = async (req, res, next) => {
  let token;

  // 1. Check if the token exists in the Headers
  // We expect the header to look like: Authorization: "Bearer <token>"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // 2. Get the token from the header (split "Bearer" from the actual token string)
      token = req.headers.authorization.split(" ")[1];

      // 3. Verify the token using our Secret Key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      //here decoded contain the data that token carry like id

      // 4. Find the user in the database using the ID hidden inside the token
      //    We use .select("-password") to ensure we don't accidentally attach the password to req.user
      req.user = await User.findById(decoded.id).select("-password");

      // 5. Move on to the next function (the controller)
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  // If there was no token at all
  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};
