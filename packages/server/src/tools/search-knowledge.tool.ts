import {tool,type Tool} from "ai"

import {z} from "zod"

import {searchKnowledge} from "../services/knowledge/search.js"

import type {KnowledgeConfig} from "../services/knowledge/search.js"

export function createSearchKnowledgeTool (
  knowledge: KnowledgeConfig,
  namespace:string
) : Tool{
  // One tool instance is created per request, so this caps searches per request.
  // Enforced here rather than via toolChoice:"none", which Groq rejects with a
  // 400 when the model still tries to call a tool.
  const MAX_SEARCHES = 1;
  let searches = 0;

  return tool({
    description: 
    "Search the website knowledge base for information relevant to the user's question. Use this for website-specific products, services, documentation, policies, FAQs, APIs, SDKs, and other indexed website content.",

    inputSchema: z.object({
      query: z
        .string()
        .min(1)
        .describe(
          "A concise semantic search query based on the information needed."
        ),
    }),

    execute: async({query})=>{

      if (searches >= MAX_SEARCHES) {
        return {
          success: false,
          error:
            "Search limit reached. Answer using the results you already have, or say you don't have that information.",
        };
      }
      searches++;

      try {
        
          const matches = await searchKnowledge({
            query ,
            namespace: namespace,
            pinecone: knowledge.pinecone,
            cohere: knowledge.cohere,
    
            topK: 4,
          });

          // Return only what the model needs. Raw matches carry ids and full
          // metadata, which are re-sent on every later turn and burn tokens.
          return matches.map((m) => {
            const meta = (m.metadata ?? {}) as Record<string, unknown>;
            const text = String(meta.pageContent ?? meta.text ?? "");
            return {
              content: text.length > 700 ? text.slice(0, 700) + "…" : text,
              ...(meta.url ? { url: meta.url } : {}),
              score: Number((m.score ?? 0).toFixed(2)),
            };
          });
      } catch {
                return {
      success: false,
      error: "Knowledge search is temporarily unavailable.",
    };
      }


    }

  })
}