import { verifyAnalysis } from "../src/services/verify.js";

const original =
  "Hi, I need a website for my bakery. It should look modern and have an online ordering form. I\u2019ll send the photos myself. Need it ASAP.";

const raw = {
  isProjectRequest: true,
  items: [
    { id: 1, label: "confirmed", category: "project_type", text: "Website for a bakery", quote: "a website for my bakery", priority: "high" },
    { id: 2, label: "confirmed", category: "features", text: "Online payments", quote: "online payments with Stripe", priority: "high" }, // made up
    { id: 3, label: "confirmed", category: "design", text: "Modern look", quote: "look modern", priority: "medium" },
    { id: 4, label: "confirmed", category: "content", text: "Client supplies photos", quote: "I'll send the photos myself", priority: "medium" },
  ],
  vagueTerms: [],
  deliverables: [
    { text: "Bakery website", sourceItemId: 1 },
    { text: "Online payments", sourceItemId: 2 },
  ],
  questions: [],
  risks: [],
};

console.log(JSON.stringify(verifyAnalysis(original, raw), null, 2));