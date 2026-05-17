import { NextResponse } from "next/server";
import { analyzeProgramPrompt } from "@/src/lib/prompt";

function safeJsonParse(content: string) {
  const cleaned = content
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleaned);
}

export async function POST(request: Request) {
  try {
    const { candidate, program, score } = await request.json();

    const apiKey = process.env.OPENAI_API_KEY;
    const apiUrl = process.env.OPENAI_API_URL;
    const model = process.env.OPENAI_MODEL;

    if (!apiKey || !apiUrl || !model) {
      return NextResponse.json(
        {
          error:
            "Missing OPENAI_API_KEY, OPENAI_API_URL, or OPENAI_MODEL in .env.local",
        },
        { status: 500 }
      );
    }

    const prompt = analyzeProgramPrompt
      .replace("{{candidate_profile}}", JSON.stringify(candidate, null, 2))
      .replace("{{program_data}}", JSON.stringify(program, null, 2))
      .replace("{{score_breakdown}}", JSON.stringify(score, null, 2));

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You are GradPilot, an evidence-based graduate program fit analysis assistant.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();

      return NextResponse.json(
        {
          error: "LLM API request failed",
          detail: errorText,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "No content returned from LLM API" },
        { status: 500 }
      );
    }

    try {
      const parsed = safeJsonParse(content);
      return NextResponse.json({ analysis: parsed, raw: content });
    } catch {
      return NextResponse.json({
        analysis: null,
        raw: content,
        warning: "Model output was not valid JSON. Showing raw output.",
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unexpected server error",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}