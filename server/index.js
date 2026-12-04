dotenv.config();
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ChatGroq } from "@langchain/groq"
import { Annotation, StateGraph } from "@langchain/langgraph";
const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

// const ai = new GoogleGenAI({
//     apikey: process.env.GEMINI_API_KEY
// });

//api ke sath
// app.post("/ai", async (req, res) => {
//     const { input } = req.body;
//     const response = await ai.models.generateContent({
//         model: "gemini-4-hydrogen",
//         contents: input,
//         config: {
//                 systemInstruction: "You are a helpful assistant and your name is motabhai."
//             }
//     })
//     return res.status(200).json({ "ai:": response.text })
// })



//using langchain
//google
// const llm = new ChatGoogleGenerativeAI({
//     model: "gemini-4-hydrogen",
// })

//groq
const llm = new ChatGroq({
    model: "openai/gpt-oss-120b",
    temperature: 0.7,
    maxTokens: 100,
    maxRetries: 2
})

// app.post("/ai", async (req, res) => {
//     const { input } = req.body;
//     const response = await llm.invoke([
//         { role: "system", content: "you are a assistent and your name is motabhai." },
//         { role: "human", content: input }
//     ])
//     return res.status(200).json({ "ai:": response.content })
// })

//using langgraph
const State = Annotation.Root({
    prompt: Annotation,
    aiMsg: Annotation
})

const callLLM = async (State) => {
    const response = await llm.invoke([
        { role: "system", content: "you are a assistent and your name is motabhai." },
        { role: "human", content: State.prompt }
    ])
    return { aiMsg: response.content }
}

const graph = new StateGraph(State)
    .addNode("agent", callLLM)
    .addEdge("__start__", "agent")
    .addEdge("agent", "__end__")
    .compile();

app.post("/ai", async (req, res) => {
    const { input } = req.body;
    const response = await graph.invoke({ prompt: input });
    return res.status(200).json({ "ai:": response.aiMsg })
})

app.listen(port, () => {
    console.log(`server running at the port ${port}`)
})
