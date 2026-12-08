import asyncHandler from "../utils/asyncHandler.js"
import ApiError from "../utils/ApiError.js"
import { User } from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import  jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import ApiResponse  from "../utils/ApiResponse.js"

const registerUser = asyncHandler(async(req, res)=>{ 
    
    const {username , email , password } = req.body
    // Checking if any field is empty
    if([ username , email , password ].some((field)=>{ 
       !field ||  field?.trim() === ""
    })){
        throw new ApiError(401 ,"Please enter email and password")
    }
     // Finding for a user if already exists

     const existedUser = await User.findOne({ email })
   
     if(existedUser){
        throw new ApiError(400 , " User Already exists with this email");
     }
     
     const coverImageLocalPath = req.file?.path;
    //  console.log("Image path:", coverImageLocalPath);
     const coverImage = await uploadOnCloudinary(coverImageLocalPath);
    //  console.log("Cloudinary response:", coverImage);

    if (!coverImage) {
    throw new ApiError(400, "Cover image upload failed");
}
    const hashedPassword = await bcrypt.hash(password , 10)
    const user = await User.create({
        username,
        email,
        password: hashedPassword, 
        coverImage: coverImage.secure_url
    })
    
    const createdUser = await User.findById(user._id).select("-password")
    if(!createdUser){
        throw new ApiError(500 , "User not created")
    }  
     
    return res.status(201).json(
        new ApiResponse(201 , {user : createdUser} , "User Created Successfully"))
})

const loginUser = asyncHandler(async(req, res) =>{
  
    const {email , password} = req.body
    // Checking whether user exists or not
    const user = await User.findOne({email})
    if(!user){
     throw new ApiError(401 , " User not found Register first")
    }

    const checkPassword = await bcrypt.compare(password , user.password);
    if(!checkPassword){
        throw new ApiError(401 ,  " Invalid Password")
    }  
const token = jwt.sign({
    _id : user._id,
    email : user.email,
    password : user.password},
process.env.ACCESS_TOKEN_SECRET,
{ expiresIn : process.env.ACCESS_TOKEN_EXPIRY}
)
if(!token){
    throw new ApiError(500, "token not generated")
}

const loggedInUser = await User.findById(user._id).select("-password -token")


return res
.status(200)
.cookie("token", token , {httpOnly : true, secure : "true",sameSite:"none"})
.json(new ApiResponse(200 , {user: loggedInUser} , "User loggedin Successfully"))
})

const logoutUser = asyncHandler(async(req,res)=>{
     
    return res
    .clearCookie("token" , {httpOnly : true, secure : "true",sameSite:"none"})
    .json( new ApiResponse(201, {} ,`User Logged Out Successfully` ))

})
 
export  const getAllUsers = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    const users = await User.find({
      _id: { $ne: loggedInUserId },
    }).select("username email coverImage createdAt");

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};
const updateProfile = asyncHandler(async (req, res) => {
  const { username } = req.body;

  const updateFields = {};

  // Update username if provided
  if (username !== undefined) {
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      throw new ApiError(400, "Username cannot be empty");
    }

    updateFields.username = trimmedUsername;
  }

  // Upload new profile picture only if user selected one
  if (req.file?.path) {
    const uploadedImage = await uploadOnCloudinary(req.file.path);

    if (!uploadedImage?.secure_url) {
      throw new ApiError(500, "Profile picture upload failed");
    }

    updateFields.coverImage = uploadedImage.secure_url;
  }

  if (Object.keys(updateFields).length === 0) {
    throw new ApiError(400, "No profile changes provided");
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: updateFields,
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password -token");

  if (!updatedUser) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      { user: updatedUser },
      "Profile updated successfully"
    )
  );
});

export {registerUser,loginUser,logoutUser,updateProfile}
