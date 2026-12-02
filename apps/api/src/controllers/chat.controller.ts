import type { Request, Response } from "express";
import { createBSDK } from "@bsdk/server";
import { groq } from "../bsdk/providers.js";
import { knowledgeConfig } from "../bsdk/KnowledgeConfig.js";
import { getRequestUser } from "../middleware/auth.middleware.js";
import { getBotById } from "../services/bot.service.js";



const bsdk = createBSDK({
  model: groq("openai/gpt-oss-120b"),
  knowledge:{
    pinecone: knowledgeConfig.pinecone,
    cohere: knowledgeConfig.cohere
  }
});

const FALLBACK_DESCRIPTION =
  "BSDK is an open-source SDK that lets developers add a knowledge-grounded AI chat widget to their own website. It ships two npm packages: @bsdk/server (chat backend) and @bsdk/ui (React chat widget). Website: https://bsdk.siddharthreddy627.workers.dev/";

const OBJECT_ID = /^[0-9a-f]{24}$/i;
const DEMO_ID =
  /^demo_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Resolved =
  | { ok: true; namespace: string | undefined; description: string }
  | { ok: false; status: 401 | 403; error: string };

// Who may chat with which bot:
//  - no botId / the default BSDK bot : public (server-side description)
//  - demo_<uuid> try-out bots        : public
//  - any other bot                   : signed-in owner only
async function resolveBot(req: Request): Promise<Resolved> {
  const body = req.body ?? {};
  const sent = typeof body.botId === "string" ? body.botId.trim() : "";
  const clientDescription =
    typeof body.description === "string" ? body.description : "";

  const defaultId = process.env.DEFAULT_BOT_ID?.trim();
  const defaultNamespace = defaultId ? `bot_${defaultId}` : undefined;
  const defaultDescription =
    process.env.DEFAULT_BOT_DESCRIPTION?.trim() || FALLBACK_DESCRIPTION;

  const bare = sent.replace(/^bot_/, "");

  // Public: BSDK's own bot. The description comes from the server, never the client.
  if (!sent || (defaultId && bare === defaultId)) {
    return {
      ok: true,
      namespace: defaultNamespace,
      description: defaultDescription,
    };
  }

  // Public: try-out bots.
  if (DEMO_ID.test(sent)) {
    return { ok: true, namespace: sent, description: clientDescription };
  }

  // Everything else is a real bot: require its owner.
  const user = getRequestUser(req);
  if (!user) return { ok: false, status: 401, error: "Not authenticated" };

  if (!OBJECT_ID.test(bare)) {
    return { ok: false, status: 403, error: "Not allowed" };
  }

  const bot = await getBotById(bare);
  if (!bot || String(bot.userId) !== user.userId) {
    return { ok: false, status: 403, error: "Not allowed" };
  }

  return {
    ok: true,
    namespace: `bot_${bare}`,
    description: (bot.description as string) || clientDescription,
  };
}

export async function chat(req: Request, res: Response) {
  const { messages } = req.body;

  const bot = await resolveBot(req);

  if (!bot.ok) {
    return res.status(bot.status).json({ error: bot.error });
  }

  const { namespace, description } = bot;

  console.log("Bot :", { namespace, hasDescription: Boolean(description) });

  const response = await bsdk.chat(messages, namespace, description);

    res.status(response.status);

  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  if (!response.body) {
    return res.end();
  }

  const reader = response.body.getReader();

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    res.write(Buffer.from(value));
  }

  res.end();
}
