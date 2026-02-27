const Message = require("../models/message.model");
const User = require("../models/user.model");
const cloudianry = require("../configs/cloudinary");

const getUserForSidebar = async (req, res) => {
  try {
    const LoggedUserId = req.user._id;
    const fillterUsers = await User.find({
      _id: { $ne: LoggedUserId },
    }).select("-password");
    res.status(200).json(fillterUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { id: recipientId } = req.params.id;
    if (!recipientId) {
      return res.status(400).json({ message: "Recipient id is require" });
    }
    const senderId = req.user._id;
    const { text, file } = req.body;
    if (text === "" && file === "") {
      return res.status(400).json({ message: "Message is emthy" });
    }
    let fileURL = "";
    if (file) {
      const uploadResponse = await cloudianry.uploader.upload(file);
      fileURL = uploadResponse.secure_url;
    }
    const newMessage = new Message({
      senderId,
      recipientId,
      text,
      file: fileURL,
    });
    await newMessage.save();
    res.json(newMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMessage = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: userToChatId } = req.params.id;
    const message = await Message.find({
      $or: [
        {
          senderId: myId,
          recipient: userToChatId,
        },
        {
          senderId: userToChatId,
          recipient: myId,
        },
      ],
    });
    res.json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const messageController = {
  getUserForSidebar,
  getMessage,
  sendMessage,
};

module.exports = messageController;
