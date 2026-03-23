import express from 'express'
import { dotenv } from 'dotenv';

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { AgentExecutor, createToolCallingAgent } from 'langchain/agents';
import { DynamicStructuredTool } from 'langchain';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import {z} from 'zord';


dotenv.config();
const app=express();
const PORT= process.env.PORT || 4000;
app.use(express.json());


//creating llm model
const model=new ChatGoogleGenerativeAI({
    model:"models/gemini-2.5-flash",
    maxOutputTokens:2048,
    temperature:0.7,
    apiKey:process.env.GEMINI_API_KEY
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
    ["system","You are heplful assistant that uses tool when needed"],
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
const executor=await AgentExecutor({
    agent,
    tools:[getMenuTool],
})
 
app.get('/',(req,res)=>{
    res.send('Home Page!');
})

app.listen(PORT,()=>{
    console.log(`App running on port :${PORT}`);
})
