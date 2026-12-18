import express from "express"
import dotenv from "dotenv"
import cookieParser from "cookie-parser"
import cors from "cors"
import { connectDB } from "./configs/connectDb.js"
import authRouter from "./routes/auth.routes.js"
dotenv.config()

const app = express()
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}
))
const PORT = process.env.PORT

app.use(express.json())
app.use(cookieParser())
app.get("/", (req, res) => {
    res.json("Hello from server ")
}) 

app.use("/api/auth", authRouter);

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`)
    connectDB()
}) 