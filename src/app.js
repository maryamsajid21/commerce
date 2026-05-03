import express from "express";
import AppDataSource from "./db.js";

const app = express();
app.use(express.json());

// POST /users — Register a new user
app.post("/users", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "name, email, and password are required" });
    }

    const userRepository = AppDataSource.getRepository("User");

    const existingUser = await userRepository.findOneBy({ email });
    if (existingUser) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const newUser = userRepository.create({ name, email, password });
    const savedUser = await userRepository.save(newUser);

    return res.status(201).json({
      user: {
        id: savedUser.id,
        name: savedUser.name,
        email: savedUser.email,
        created_at: savedUser.created_at
      }
    });
  } catch (err) {
    next(err);
  }
});

export default app;