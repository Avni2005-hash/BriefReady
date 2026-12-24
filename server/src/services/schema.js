// The contract for the AI's answer. Used to force structured output,
// and (in Step 8) to validate it.

export const LABELS = ["confirmed", "unclear", "missing"];

export const CATEGORIES = [
  "project_type",       // what is being built (website, app, dashboard...)
  "pages",              // pages / screens / sections
  "features",           // functionality (forms, login, payments...)
  "design",             // look and feel, branding
  "content",            // text, images, logo, who supplies them
  "timeline",           // deadlines, dates, "quickly", "ASAP"
  "budget",             // cost, payment terms
  "responsibilities",   // who does what (client / team)
  "technical",          // platform, hosting, integrations, languages
  "definition_of_done", // how completion is judged
  "other",
];

export const PRIORITIES = ["high", "medium", "low"];

export const analysisSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "isProjectRequest",
    "notProjectReason",
    "overview",
    "items",
    "vagueTerms",
    "deliverables",
    "questions",
    "risks",
  ],
  properties: {
    isProjectRequest: {
      type: "boolean",
      description: "false if the text is not a request to build or make something.",
    },
    notProjectReason: {
      type: ["string", "null"],
      description: "Short, friendly reason when isProjectRequest is false, otherwise null.",
    },
    overview: {
      type: ["string", "null"],
      description:
        "One or two sentences restating ONLY what is confirmed. null if nothing is confirmed.",
    },
    items: {
      type: "array",
      description: "Every requirement point found or found to be missing.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "label", "category", "text", "quote", "priority"],
        properties: {
          id: { type: "integer", description: "Unique number starting at 1." },
          label: { type: "string", enum: LABELS },
          category: { type: "string", enum: CATEGORIES },
          text: {
            type: "string",
            description: "The requirement or decision, in plain words.",
          },
          quote: {
            type: ["string", "null"],
            description:
              "Exact, word-for-word phrase copied from the request. Required for confirmed and unclear. null for missing.",
          },
          priority: { type: "string", enum: PRIORITIES },
        },
      },
    },
    vagueTerms: {
      type: "array",
      description: "Vague words or phrases found in the request.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["term", "quote", "why"],
        properties: {
          term: { type: "string" },
          quote: { type: "string", description: "Exact phrase from the request." },
          why: { type: "string", description: "What is undefined about it." },
        },
      },
    },
    deliverables: {
      type: "array",
      description: "Checklist built ONLY from confirmed items.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["text", "sourceItemId"],
        properties: {
          text: { type: "string" },
          sourceItemId: {
            type: "integer",
            description: "id of the confirmed item this deliverable comes from.",
          },
        },
      },
    },
       questions: {
      type: "array",
      description: "One question for every unclear and missing item, most important first.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "priority", "relatedItemId", "suggestion"],
        properties: {
          question: { type: "string" },
          priority: { type: "string", enum: PRIORITIES },
          relatedItemId: {
            type: ["integer", "null"],
            description: "id of the unclear or missing item this clarifies.",
          },
          suggestion: {
            type: ["string", "null"],
            description:
              "A short proposed answer the team could offer the client, or null if it would be a guess about the client's own facts.",
          },
        },
      },
    },
    risks: {
      type: "array",
      description: "Scope, deadline or requirement risks.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["text", "severity"],
        properties: {
          text: { type: "string" },
          severity: { type: "string", enum: PRIORITIES },
        },
      },
    },
  },
};