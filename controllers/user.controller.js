const UserModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const secret = process.env.SECRET;
const cloudianry = require("../configs/cloudinary");

const signUp = async (req, res) => {
  const { fullname, email, password } = req.body;
  if (!fullname || !email || !password) {
    return res.status(400).send({
      message: "Please provide fullname, email, and password",
    });
  }

  try {
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "This email is already registered" });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    const user = await UserModel.create({
      fullname,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign({ id: user._id, email: user.email }, secret || "", {
      expiresIn: "1d",
    });

    res.cookie("jwt", token, {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
    });

    return res.status(201).json({
      message: "User registered successfully",
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      profilePicture: user.profilePicture || "",
      accessToken: token,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error.message || "Some errors occurred while registering a new user",
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).send({
      message: "Please provide email and password",
    });
  }
  try {
    const userDoc = await UserModel.findOne({ email });
    if (!userDoc) {
      return res.status(404).send({ message: "User not found" });
    }
    const isPasswordMatched = bcrypt.compareSync(password, userDoc.password);
    if (!isPasswordMatched) {
      return res.status(401).send({ message: "Invalid credentials" });
    }
    //login successfully
    jwt.sign({ email, id: userDoc._id }, secret, {}, (err, token) => {
      if (err) {
        return res.status(500).send({
          message: "Internal server error: Authentication failed",
        });
      }
      //token generation
      res.send({
        message: "User logged in successfully",
        id: userDoc._id,
        email,
        fullname: userDoc.fullname,
        accessToken: token,
      });
    });
  } catch (error) {
    res.status(500).send({
      message: error.message || "Some errors occurred while logging in user",
    });
  }
};

const logout = async (req, res) => {
  try {
    res.cookie("jwt", "", { maxAge: 0 });
    res.status(200).json({ message: "logged out Complete" });
  } catch (error) {
    res.status(500).json({ message: error.message || "error when logout" });
  }
};

const UpdateProfile = async (req, res) => {
  try {
    const fullname = req.body?.fullname;
    // ? is for prevent undefine
    const profilePicture = req.body?.profilePicture;
    const userId = req.user._id;
    if (fullname && profilePicture) {
      //upload picture to cloudianry
      const uploadResponse = await cloudianry.uploader.upload(profilePicture);
      if (!uploadResponse) {
        res
          .status(500)
          .json({ message: "Error while uploading profile picture" });
      }
      const updatedUser = await UserModel.findByIdAndUpdate(
        userId,
        { fullname: fullname, profilePic: uploadResponse.secure_url },
        { new: true },
      );

      if (!updatedUser) {
        res.status(500).json({ message: "Error while update" });
      }
      return res.status(200).json({ message: "Update SuccessFully" });
    } else if (fullname) {
      const updatedUser = await UserModel.findByIdAndUpdate(
        userId,
        { fullname: fullname },
        { new: true },
      );

      if (!updatedUser) {
        res.status(500).json({ message: "Error while update" });
      }
      return res.status(200).json({ message: "Update SuccessFully" });
    } else if (profilePicture) {
      const uploadResponse = await cloudianry.uploader.upload(profilePicture);
      if (!uploadResponse) {
        res
          .status(500)
          .json({ message: "Error while uploading profile picture" });
      }
      const updatedUser = await UserModel.findByIdAndUpdate(
        userId,
        { profilePic: uploadResponse.secure_url },
        { new: true },
      );

      if (!updatedUser) {
        res.status(500).json({ message: "Error while update" });
      }
      return res.status(200).json({ message: "Update SuccessFully" });
    }
  } catch (error) {
    res
      .status(500)
      .json({ message: error.message || "error while UpdateProfile" });
  }
};

const CheckAuth = async (req, res) => {
  try { res.status(200).json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message || "error while CheckAuth" });
  }
};

const userController = { signUp, login, logout, UpdateProfile, CheckAuth };
module.exports = userController;
