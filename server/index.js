import express from "express"
import dotenv from "dotenv"
import cookieParser from "cookie-parser"
import cors from "cors"
import { connectDB } from "./configs/connectDb.js"
import authRouter from "./routes/auth.routes.js"
import aiRouter from "./routes/ai.routes.js"
import roadmapRouter from "./routes/roadmap.routes.js"
import careerRouter from "./routes/career.routes.js"
dotenv.config()

const app = express()
app.use(cors({
    origin: "https://bitnomads.vercel.app",
    credentials: true
}
))
const PORT = process.env.PORT || 3000

app.use(express.json())
app.use(cookieParser())
app.get("/", (req, res) => {
    res.json("Hello from server ")
})

app.use("/api/auth", authRouter);
app.use("/api/agents", aiRouter)
app.use("/api/roadmap", roadmapRouter)
app.use("/api/careers", careerRouter)


app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`)
    connectDB()
}) 