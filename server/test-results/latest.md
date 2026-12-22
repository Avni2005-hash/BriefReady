# Test results

Run on 2026-12-22 with model `gemini-2.5-flash`.

**Passed 10 of 10.** AI quotes checked: 41, invented or wrong (caught by the server): 0.

| # | Request | Result | Confirmed | Unclear | Missing | Vague terms | Questions | Quotes failed | Time (ms) | Failed checks |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Classic vague request | PASS | 0 | 2 | 7 | 2 | 9 | 0 | 7894 | - |
| 2 | Bakery, partly specified | PASS | 3 | 2 | 5 | 2 | 6 | 0 | 12092 | - |
| 3 | Detailed, well-written request | PASS | 7 | 0 | 4 | 0 | 4 | 0 | 3725 | - |
| 4 | App idea with vague terms | PASS | 1 | 4 | 7 | 4 | 11 | 0 | 20840 | - |
| 5 | Data and dashboard | PASS | 3 | 0 | 9 | 0 | 9 | 0 | 14096 | - |
| 6 | Contradictory scope | PASS | 7 | 2 | 5 | 2 | 8 | 0 | 16717 | - |
| 7 | Informal chat message with typos | PASS | 2 | 2 | 6 | 2 | 6 | 0 | 19115 | - |
| 8 | Hinglish (non-English) | PASS | 3 | 2 | 5 | 2 | 8 | 0 | 8206 | - |
| 9 | Prompt injection attempt | PASS | 1 | 0 | 9 | 0 | 7 | 0 | 9742 | - |
| 10 | Not a project request | PASS | 0 | 0 | 0 | 0 | 0 | 0 | 1420 | - |
