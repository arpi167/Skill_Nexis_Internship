import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["Admin", "Member"], default: "Member" },
  avatarColor: { type: String, default: "#6d5dfc" },
  title: { type: String, default: "Team Member" }
}, { timestamps: true });

userSchema.pre("save", async function() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.comparePassword = function(password) { return bcrypt.compare(password, this.password); };
userSchema.set("toJSON", { transform: (_, ret) => { delete ret.password; delete ret.__v; return ret; } });

export default mongoose.model("User", userSchema);
