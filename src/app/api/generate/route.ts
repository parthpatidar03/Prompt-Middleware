import { NextRequest, NextResponse } from 'next/server';
import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { GenerateRequest, PromptBlueprint } from '@/types/blueprint';

const model = new ChatOpenAI({
  modelName: 'gpt-4o-mini',
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

const prompt = ChatPromptTemplate.fromMessages([
  ['system', `You are {persona}.

Context: {context}

Constraints: {constraints}

Please provide your response in the following format: {format}`],
  ['human', '{task}'],
]);

const outputParser = new StringOutputParser();

const chain = prompt.pipe(model).pipe(outputParser);

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    const { blueprint } = body;

    if (!blueprint) {
      return NextResponse.json(
        { error: 'Blueprint is required' },
        { status: 400 }
      );
    }

    // Validate blueprint has all required fields
    const requiredFields = ['persona', 'context', 'task', 'constraints', 'format'];
    for (const field of requiredFields) {
      if (!(field in blueprint) || !blueprint[field as keyof PromptBlueprint]) {
        return NextResponse.json(
          { error: `Blueprint missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const result = await chain.invoke({
      persona: blueprint.persona,
      context: blueprint.context,
      task: blueprint.task,
      constraints: blueprint.constraints,
      format: blueprint.format,
    });

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to generate response' },
        { status: 500 }
      );
    }

    return NextResponse.json({ result });
  } catch (error) {
    console.error('Generate API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
