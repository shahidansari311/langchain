
import { config } from 'dotenv';
config();

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { SerpAPI } from '@langchain/community/tools/serpapi';
import { HumanMessage, SystemMessage } from "@langchain/core/messages";


// Model creation
const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash-lite",   // use a valid model name
    maxOutputTokens: 2048,
    temperature: 0.7,
    apiKey: process.env.GEMINI_API
});

// Tool setup
const searchTool = new SerpAPI(process.env.SERP_API, {
    location: "India",
});

searchTool.name = "web_search";
searchTool.description = "Use this tool to search the web for current news and information. Input should be a plain search query string like 'ISRO latest news 2026'.";


const tools = [searchTool];

// Modern agent creation using LangGraph
const agent = createReactAgent({
    llm: model,
    tools,
    stateModifier: new SystemMessage(
        "You are a helpful assistant. Always use the search tool to find current information."
    )
});

// Invoke agent
const res = await agent.invoke({
    messages: [new HumanMessage("Search for latest news about ISRO")]
});

// Print last message (the final answer)
const lastMessage = res.messages.at(-1);
console.log("Response:", lastMessage.content);