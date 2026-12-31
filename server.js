import { origins } from "./build.js";
import { hint,labels } from "./web/conversation.js";
import { chat, brief,infer } from "./model.js";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { get, ruleText } from "./web/core.js";
for (const [site, origin] of origins.entries()) {
  const root = path.resolve("dist", String(site));
  http
    .createServer(async (req, res) => {
      try {
        if (req.headers.host !== new URL(origin).host)
          throw Error("Host refused");
        const route = new URL(req.url, origin).pathname;
        if (req.method === "POST") {
          if (
            req.headers.origin !== origin ||
            !req.headers["content-type"]?.includes("application/json")
          )
            throw Error("Local origin required");
          let raw = "";
          for await (const part of req) {
            raw += part;
            if (raw.length > 120000) throw Error("Too large");
          }
          const body = JSON.parse(raw);
          if(route==="/intent" && !site){
            const q=String(body.q||"").slice(0,320)
            const prediction=await infer("Classify this insurance case follow-up in "+labels[body.lang]+". Choose compare for discrepancies, next for advice, year for dates, amount for figures or help if unrelated. Previous question: "+String(body.previous||"").slice(0,320)+" Current question: "+q,["compare","next","amount","year","help"])
            const intent=hint(q)==="help"?prediction:hint(q)
            res.setHeader("Content-Type","application/json")
            return res.end(JSON.stringify({intent,prediction}))
          }

          if (route === "/v1/chat/completions") return await chat(body, res);
          if (route === "/brief" && get(body.id)) {
            const note = await brief(String(body.reason).slice(0, 220));
            res.setHeader("Content-Type", "application/json");
            return res.end(
              JSON.stringify({ note, model: "Qwen2.5 0.5B · local CPU" }),
            );
          }
          throw Error("Unknown action");
        }
        res.setHeader("Access-Control-Allow-Origin", "*");
        const file = path.resolve(
          root,
          "." + (route === "/" ? "/index.html" : decodeURIComponent(route)),
        );
        if (
          !file.startsWith(root + path.sep) ||
          !fs.existsSync(file) ||
          !fs.statSync(file).isFile()
        ) {
          res.writeHead(404);
          return res.end("Missing");
        }
        res.setHeader(
          "Content-Type",
          {
            ".html": "text/html",
            ".js": "text/javascript",
            ".mjs": "text/javascript",
            ".woff2": "font/woff2",
            ".json": "application/json",
            ".css": "text/css",
          }[path.extname(file)] + "; charset=utf-8",
        );
        res.setHeader("Cache-Control", "no-store");
        fs.createReadStream(file).pipe(res);
      } catch (e) {
        console.error(e.message);
        if (!res.headersSent) res.writeHead(400);
        res.end("Local request failed");
      }
    })
    .listen(4870 + site, "127.0.0.1", () => console.log(origin));
}
