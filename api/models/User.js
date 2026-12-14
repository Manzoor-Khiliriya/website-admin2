const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: { type: String, enum: ["superadmin", "editor"], default: "editor" },
    sites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Site" }], // sites an editor can manage
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
