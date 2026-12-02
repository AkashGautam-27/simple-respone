dotenv.config();
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

const ai = new GoogleGenAI({
    apikey: process.env.GEMINI_API_KEY
});

app.post("/ai", async (req, res) => {
    const { input } = req.body;
    const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: input
    })
    return res.status(200).json({ "ai:": response.text })
})

app.listen(port, () => {
    console.log(`server running at the port ${port}`)
})
