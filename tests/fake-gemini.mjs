// A stand-in for the Gemini API, for trying the interface without a key. Test use only.
// PORT=4010 node tests/fake-gemini.mjs, then start the app with
// GOOGLE_GEMINI_BASE_URL=http://localhost:4010 GEMINI_API_KEY=fake GEMINI_MODEL=fake-model
// Set FAIL_JUDGE=mill to make one judge answer with an invalid verdict.
import { createServer } from "node:http";

createServer(async (request, response) => {
  if (request.method !== "POST") return response.end("Fake Gemini server");
  let raw = "";
  for await (const chunk of request) raw += chunk;
  const body = JSON.parse(raw);
  const prompt = body.contents[0].parts[0].text;
  const judge = /"id": "(\w+)",\s*"name": "Judge/.exec(prompt)?.[1];
  const answer = judge
    ? { verdict: judge === process.env.FAIL_JUDGE ? "MAYBE" : judge === "mill" ? "JUSTIFIED" : "NOT JUSTIFIED",
        principle: "FAKE principle", reasons: ["FAKE reason one", "FAKE reason two"],
        objection: "FAKE objection", answer: "FAKE answer", doubt: "FAKE doubt" }
    : { position: "FAKE position", points: ["FAKE one", "FAKE two", "FAKE three"],
        objection: "FAKE objection", answer: "FAKE answer", doubt: "FAKE doubt", closing: "FAKE closing" };
  setTimeout(() => {
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({
      candidates: [{ content: { role: "model", parts: [{ text: JSON.stringify(answer) }] }, finishReason: "STOP" }],
      usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 50 },
      modelVersion: "fake-model",
    }));
  }, Number(process.env.DELAY_MS ?? 1200));
}).listen(Number(process.env.PORT ?? 4010));
