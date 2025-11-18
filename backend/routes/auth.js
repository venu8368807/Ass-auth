import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import UserClientMap from "../models/UserClientMap.js";
import authCheck from "../middleware/authCheck.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, client_id } = req.body;

    // check existing user
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: "Email already exists" });

    // hash password
    const hashed = await bcrypt.hash(password, 10);

    // create user
    const user = await User.create({ name, email, password: hashed });

    // map user → client
    await UserClientMap.create({
      user_id: user._id,
      client_id
    });

    return res.status(201).json({ message: "Signup successful" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Invalid credentials" });

    // generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    return res.json({ message: "Login successful", token });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.get("/profile", authCheck, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

export default router;
