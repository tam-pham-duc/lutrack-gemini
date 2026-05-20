import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Server-side initialization of GoogleGenAI
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;

    const ai = getAIClient();

    if (action === "generate-checklist") {
      const { taskTitle, taskDescription, projectType } = payload;
      
      const prompt = `Define a step-by-step checklist or work instruction breakdown for a business task in a high-performance modern business operating system.
Task Title: "${taskTitle}"
Description: "${taskDescription || 'No description provided'}"
Project Category/Type: "${projectType || 'General Operations'}"

Provide a structured JSON output with a list of checklist items. Each item must have:
- title (string, concise action item)
- description (string, why it matters or quick tip)
- priority (string, low, medium, or high)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are LuTrack AI, an elite enterprise operations consultant and system architect. Your goal is to generate actionable, distinct, realistic operational checklists for professional workflows.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              checklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    priority: { type: Type.STRING }
                  },
                  required: ["title", "description", "priority"]
                }
              }
            },
            required: ["checklist"]
          }
        }
      });

      const responseText = response.text || "{}";
      return NextResponse.json(JSON.parse(responseText));
    }

    if (action === "summarize-project") {
      const { projectName, clientName, tasks } = payload;
      
      const taskSummary = tasks && tasks.length > 0
        ? tasks.map((t: any) => `- Name: ${t.title}, Status: ${t.status}, Priority: ${t.priority}, Due: ${t.dueDate || 'N/A'}`).join("\n")
        : "No tasks created yet in this project.";

      const prompt = `Review the following project information and tasks, and provide an analytical executive summary of its current operational risk, progress distribution, and immediate corrective suggestions.
Project Name: "${projectName}"
Client: "${clientName || 'Internal'}"
Current Scope/Tasks:
${taskSummary}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the LuTrack OS Executive Advisor. You evaluate operational metrics, task queues, and timeline risks, providing clear, brief, objective, risk-focused assessments. No marketing fluff.",
        }
      });

      return NextResponse.json({ summary: response.text });
    }

    if (action === "suggest-workflow-template") {
      const { businessSector } = payload;
      
      const prompt = `Generate a high-performance workspace template configuration for the business sector: "${businessSector}".
A configuration must include:
- workspaceName (e.g. "Acme Construction Studio")
- recommendedProjects (array of 2 projects: each has name, description, clientSegment)
- taskPhases (array of 4 core operational checklist phases appropriate for these projects)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are LuTrack Enterprise Architect. You design optimized structural task phases, client lists, and operational templates for diverse businesses.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              workspaceName: { type: Type.STRING },
              recommendedProjects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    clientSegment: { type: Type.STRING }
                  },
                  required: ["name", "description", "clientSegment"]
                }
              },
              taskPhases: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["workspaceName", "recommendedProjects", "taskPhases"]
          }
        }
      });

      const responseText = response.text || "{}";
      return NextResponse.json(JSON.parse(responseText));
    }

    // Default chat fallback
    const { prompt, context } = payload;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Context: ${JSON.stringify(context || {})} \n\nUser Question: ${prompt}`,
      config: {
        systemInstruction: "You are LuTrack AI, a core component of the LuTrack Business Operating System (BOS). You help business operators, project managers, and team leads optimize execution. Answer clearly and keep your response highly tactical and brief."
      }
    });

    return NextResponse.json({ text: response.text });

  } catch (error: any) {
    console.error("Gemini API server route error:", error);
    return NextResponse.json(
      { error: error?.message || "An error occurred during AI computation." },
      { status: 500 }
    );
  }
}
