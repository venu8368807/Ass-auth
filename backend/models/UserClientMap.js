import mongoose from "mongoose";

const userClientMapSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  client_id: { type: String, required: true }, 
}, { timestamps: true });

export default mongoose.model("UserClientMap", userClientMapSchema);
