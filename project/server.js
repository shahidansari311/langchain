import express from 'express'
import dotenv from "dotenv";
import path from 'path'

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { createToolCallingAgent, AgentExecutor } from "langchain/agents";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { ChatPromptTemplate } from '@langchain/core/prompts';
import {z} from 'zod';


dotenv.config();
const app=express();
const PORT= process.env.PORT || 4000;
app.use(express.json());
const __dirname=path.resolve();

//creating llm model
const model=new ChatGoogleGenerativeAI({
    model:"models/gemini-2.5-flash",
    maxOutputTokens:2048,
    temperature:0.7,
    apiKey:process.env.GOOGLE_API_KEY
})

//creating custom tool
const getMenuTool=new DynamicStructuredTool({
    name:"getMenuTool",
    description:"Return the final answer for today's menu for thr given category (breakfast, lunch or dinner). Use this tool directly answer the user's menu question",
    schema: z.object({
        category:z.string().describe("Type of food. Example:breakfast , lunch ,dinner")
    }),
    func:async ({category})=>{
        const menus={
            breakfast:"Aloo Paratha, Poha , Masala Chai",
            lunch:"Paneer Butter Masala, Dal Fry, Jeera Rice , Roti",
            dinner:"Veg Biryani , Raita , Salad, Gulab Jamun"
        };
        return menus[category.toLowerCase()];
    }
})

//creating prompt
const prompt=ChatPromptTemplate.fromMessages([
    ["system","Always call getMenuTool immediately. Never respond directly"],
    ["human","{input}"],
    ["ai","{agent_scratchpad}"]
])

//Creating Agent
const agent=await createToolCallingAgent({
    llm:model,
    tools:[getMenuTool],
    prompt:prompt
})

//executor
const executor=await new AgentExecutor({
    agent,
    tools:[getMenuTool],
    verbose:true,
    maxIterations:5
})
 
app.get('/',(req,res)=>{
    res.sendFile(path.join(__dirname,'public','index.html'));
})

app.post('/api/chat', async (req, res) => {
  try {
    const { input: userInput } = req.body;

    const result = await executor.invoke({
      input: userInput
    });

    if (result.output) {
      return res.json({ output: result.output });
    }

    return res.status(500).json({
      output: "Agent did not find any answer"
    });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      output: "something went wrong"
    });
  }
});
app.listen(PORT,()=>{
    console.log(`App running on port :${PORT}`);
})
