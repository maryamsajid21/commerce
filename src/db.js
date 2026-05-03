import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import User from "./entities/User.js";

dotenv.config();

const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME || "ecommerce_test",
  synchronize: true,
  logging: false,
  entities: [User]
});

export default AppDataSource;