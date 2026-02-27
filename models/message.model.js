const mongoose = require("mongoose");
const { Schema, model } = mongoose;
const MessageSchema = new Schema(
  {
    text: { type: String },
    file: { type: String },
    sender: { type: Schema.Types.ObjectId, ref: "User", require: true },
    recipient: { type: Schema.Types.ObjectId, ref: "User", require: true },
  },
  { timestamps: true },
);
const MessageModel = model("Message", MessageSchema);
module.exports = MessageModel;
