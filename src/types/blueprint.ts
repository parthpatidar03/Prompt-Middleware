export interface PromptBlueprint {
  persona: string;    // e.g., "Senior React Engineer"
  context: string;    // e.g., "User is asking about Redux vs Context API"
  task: string;       // e.g., "Explain the difference using code examples"
  constraints: string;// e.g., "No analogies, use functional components"
  format: string;     // e.g., "Markdown table"
}

export interface ArchitectRequest {
  rawPrompt: string;
}

export interface ArchitectResponse {
  blueprint: PromptBlueprint;
}

export interface GenerateRequest {
  blueprint: PromptBlueprint;
}

export interface GenerateResponse {
  result: string;
}
