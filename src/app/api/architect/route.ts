import { NextRequest, NextResponse } from 'next/server';
import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { JsonOutputParser } from '@langchain/core/output_parsers';
import { PromptBlueprint, ArchitectRequest } from '@/types/blueprint';

const model = new ChatOpenAI({
  modelName: 'gpt-4o-mini',
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert prompt engineer and architect. Your job is to analyze a user's raw, potentially vague prompt and restructure it into a clear, actionable blueprint.

You MUST respond with ONLY valid JSON matching this exact structure (no markdown, no code blocks, no extra text):

{{
  "persona": "The ideal AI persona to answer this query (e.g., 'Senior React Engineer', 'Data Scientist with 10 years experience')",
  "context": "The background context and what the user is really asking about",
  "task": "A clear, specific task statement for what needs to be accomplished",
  "constraints": "Any limitations, requirements, or specific approaches to follow",
  "format": "The desired output format (e.g., 'Markdown with code examples', 'Step-by-step guide', 'Bullet points')"
}}

Guidelines:
- Infer the best persona based on the domain of the question
- Extract implicit context that would help answer the query
- Transform vague requests into specific, actionable tasks
- Add sensible constraints if the user hasn't specified any
- Suggest an appropriate output format for the type of content

IMPORTANT: Output ONLY the JSON object, nothing else.`;

const prompt = ChatPromptTemplate.fromMessages([
  ['system', SYSTEM_PROMPT],
  ['human', '{rawPrompt}'],
]);

const outputParser = new JsonOutputParser<PromptBlueprint>();

const chain = prompt.pipe(model).pipe(outputParser);
 
// Handle POST requests to generate a prompt blueprint
// export a function named POST so that Next.js can recognize it as an API route
export async function POST(request: NextRequest) {
  try {
    const body: ArchitectRequest = await request.json();
    const { rawPrompt } = body;

    if (!rawPrompt || rawPrompt.trim() === '') {
      return NextResponse.json(
        { error: 'Raw prompt is required' },
        { status: 400 }
      );
    }

    const blueprint = await chain.invoke({ rawPrompt });

    // Validate the blueprint has all required fields
    const requiredFields = ['persona', 'context', 'task', 'constraints', 'format'];
    for (const field of requiredFields) {
      if (!(field in blueprint)) {
        return NextResponse.json(
          { error: `Blueprint missing required field: ${field}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ blueprint });
  } catch (error) {
    console.error('Architect API error:', error);
    return NextResponse.json(
      { error: 'Failed to process prompt' },
      { status: 500 }
    );
  }
}
