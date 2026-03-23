import {config} from 'dotenv'
config();


import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { SerpAPI } from '@langchain/community/tools/serpapi';
import { createReactAgent } from "@langchain/langgraph/prebuilt";

//Model creation
const model=new ChatGoogleGenerativeAI({
    model:"gemini-2.5-flash-lite",
    maxOutputTokens:2048,
    temperature:0.7,
    apiKey:process.env.GEMINI_API
});

//importing tool
const searchTool=new SerpAPI(process.env.SERP_API,{
    location:"India",
})

const agent = await createReactAgent({
  llm: model,
  tools: [searchTool],
});

const res = await model.invoke("What is latest news about Mau,Uttar Pradesh");
console.log(res.content);
