# 🚀 BriefReady

**Turn a vague project request into a clear, editable brief before any work begins.**

Freelancers and small teams often receive requests like *"Build a modern website quickly."*
That sentence leaves out the pages, features, content, deadline and definition of done.
Guessing those details leaves the client and the builder expecting different results.

BriefReady lets you paste the request and get a draft brief that separates what the client
**actually said** from what is **unclear** and what is **missing**, quotes the original words
as evidence, and lists the questions to send back. Nothing is silently invented.

> 🏆 Built for **CodeWarriors India 2026 - National Hackathon** (Round 2: The Build).

- 🌐 **Live app:** (https://brief-ready-7q9rtk1dp-avnishuklaam-9036.vercel.app/)
---

## 📝 How to use it

1. 🌐 Open the app and paste a project request, or click one of the **Try an example** buttons.
2. 🔍 Click **Analyse request**. The first request after a quiet period can take up to a minute
   while the free server wakes up.
3. 📊 **Review tab:** see the original wording with quoted phrases highlighted next to the list of Confirmed, Unclear and Missing points, the vague terms and the risks.
4. ✏️ **Brief tab:** edit the project overview, the deliverables checklist and the
   **To be confirmed** questions. Answer a question and add it to the overview.
5. 📄 **Final brief tab:** copy it, download it as Markdown, or print it to PDF.

## ✨ Features

- 🔎 **Original wording beside the review.** Every Confirmed or Unclear point shows the exact
  phrase it came from, and clicking a highlight or a card jumps to its match.
- 🏷️ **Three labels:** Confirmed (stated clearly), Unclear (mentioned but vague) and
  Missing (not mentioned).
- 💬 **Vague-term detection** (words like *modern*, *simple*, *ASAP*, *user-friendly*), using
  both the AI and a rule-based word list.
- 🛠️ **Editable brief** made only from confirmed details:
  - 📌 *Project overview* for what the project is and the conditions around it
  - ✅ *Deliverables checklist* for the pages and features to be built, with tick boxes
  - ❓ *To be confirmed* for everything still open, as prioritised questions
- 💡 **Suggested answers** on questions where one is reasonable. They are labelled as
  suggestions, left empty for budget, dates and anything only the client knows, and tagged
  **Proposed** if you accept one.
- 🔄 **Answer a question and it moves into the brief.** Answers can be moved back.
- 📋 **Copy the questions** as a ready-to-send message, with or without suggestions.
- 📥 **Copy, download (.md) and print/save as PDF** the final brief. Unresolved points stay
  marked in every format, and the client's original request is included.
- 💾 **Work survives a page refresh** within the same browser tab.

## 🛡️ How it avoids presenting assumptions as facts

The AI is treated as a helpful but unreliable assistant. The server checks everything it returns.

| Safeguard | What it does |
|---|---|
| 🔍 **Quote verification** | Every quote on a Confirmed or Unclear item must appear in the original request (case, spacing and curly quotes are ignored). An item whose quote cannot be found is downgraded to Missing. |
| 📋 **Forced structured output** | The model must answer in a fixed JSON schema, so it cannot reply in free text. |
| 💬 **Vague-term word list** | Catches vague words the AI misses, and turns a Confirmed item containing one into Unclear. |
| 🔧 **Reference repair** | Deliverables and questions must point to real items. A question about a Confirmed item is dropped. Every unresolved item gets a question. |
| 📝 **Server-written overview** | The summary is built from verified Confirmed items, never taken from the AI's own wording. |
| 🚫 **Suggestion guard** | Suggestions are removed for budget and timeline topics, even if the model supplies one. |
| 🔐 **Prompt-injection defence** | The pasted text is wrapped as data and the model is told never to follow instructions inside it. |
| 👤 **Human in the loop** | Every output is a draft that the user can edit, move, delete or reset. |

## ⚙️ How it works

``` 
Browser (React + Vite)
   |  POST /api/analyze  { text }
   v
Express server
   |-- validate length, rate limit, cache identical requests
   |-- send the request to the Gemini API with a strict JSON schema
   |-- verify quotes, add vague-term rules, repair references (verify.js)
   v
{ original, analysis }  ->  Review / Brief / Final brief screens
```

## 💻 Tech stack

| Part | Technology |
|---|---|
| 🎨 Frontend | React (Vite), Tailwind CSS |
| ⚙️ Backend | Node.js, Express |
| 🤖 AI | Google Gemini API (free tier), structured JSON output |
| ☁️ Hosting | Vercel (client), Render (server) |
| 🗄️ Database | None yet. Briefs are kept in the browser tab (`sessionStorage`). MongoDB is planned for Round 3. |

## 🔒 Privacy, security and responsible use

- 📤 **Your text is sent to an AI service** (Google Gemini) for analysis. Do not paste
  passwords, payment details or other confidential information. Free-tier AI services may use
  submitted text to improve their products, so check Google's current terms.
- 📝 The server does not log the text of requests, only timings and sizes.
- 🔑 The API key lives only on the server and is never sent to the browser.
- 🛡️ Input is length-limited and rate-limited, and identical requests are served from a short
  in-memory cache.
- 👀 Output is a **draft**. A person reviews and edits everything before anything is shared.
- ♿ Status is always written in words as well as colour, controls have text labels, and the
  copy and status messages are announced to screen readers.

## ⚠️ Known limitations

- 🌍 The vague-term word list is mostly English, with a few Hinglish words.
- 🎲 AI labels can vary slightly between runs. Identical text is cached, and the temperature
  is set to zero to reduce this.
- 💾 Briefs are not stored on a server. They live in the browser tab and are lost when it is closed.
- 💤 The free hosting tier sleeps when idle, so the first request can be slow.
- 💡 Suggested answers are proposals made by a language model. They are never confirmed
  automatically and must be agreed with the client.
- ⚖️ The tool does not give legal advice, and a brief is not a contract.

## 🗺️ Roadmap (Round 3)

1. 🔄 **Clarification loop.** Paste the client's replies, re-run the analysis, and settle the
   open points with version history.
2. ✍️ **Client approval and signed agreement.** A shareable review link, approval, a PDF
   agreement with timestamps, and preserved versions (this adds the MongoDB database).
3. 📊 **Scope-change comparison.** Compare a new request with the approved brief and show
   what is already included and what is additional scope.

## 🤖 AI and tools disclosure

- 🧠 **In the product:** the Google Gemini API analyses each request. Its output is validated
  and corrected by the server code described above.
- 🛠️ **During development:** an AI assistant helped with planning, code, prompts and
  documentation. All code was reviewed, tested and integrated by the author.
- 📦 **Libraries:** React, Vite, Tailwind CSS, Express, `cors`, `express-rate-limit`, `dotenv`,
  `@google/genai`, each used under its own licence.

## 👩‍💻 Author

**Avni Shukla** (avnishukla.am), sole team member. Built during the official
CodeWarriors India 2026 build window.
