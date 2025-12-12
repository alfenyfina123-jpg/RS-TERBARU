import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AgentType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// Schema for the Orchestrator's routing decision
const routingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    targetAgent: {
      type: Type.STRING,
      enum: [
        AgentType.REGISTRATION,
        AgentType.APPOINTMENTS,
        AgentType.EMR,
        AgentType.BILLING,
        AgentType.ORCHESTRATOR // Fallback/General
      ],
      description: "The specialist agent best suited to handle the request."
    },
    reasoning: {
      type: Type.STRING,
      description: "Brief reason for routing."
    },
    initialResponse: {
      type: Type.STRING,
      description: "A short transitional message to the user."
    }
  },
  required: ["targetAgent", "reasoning", "initialResponse"]
};

const SYSTEM_INSTRUCTION_ORCHESTRATOR = `
You are the Hospital System Coordinator (Orchestrator). 
Your ONLY job is to route queries to the correct sub-agent.
1. Registration Agent: New patients, admission, identity updates.
2. Appointment Agent: Scheduling, cancellations, doctor availability.
3. EMR Agent: Medical records, summaries, history (FHIR/SATUSEHAT context).
4. Billing Agent: Invoices, insurance, costs (BLUD/Accrual basis).

If the query is general health info not requiring hospital data, route to ORCHESTRATOR but use Google Search tools later.
`;

export const routeQuery = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_ORCHESTRATOR,
        responseMimeType: "application/json",
        responseSchema: routingSchema,
        temperature: 0.1 // Low temperature for deterministic routing
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Routing error:", error);
    return {
      targetAgent: AgentType.ORCHESTRATOR,
      reasoning: "Error in routing, defaulting to general.",
      initialResponse: "I apologize, I'm having trouble routing your request. How can I help?"
    };
  }
};

export const chatWithSpecialist = async (
  agent: AgentType,
  history: { role: string; parts: { text: string }[] }[],
  message: string
) => {
  let instruction = "";
  let tools = [];

  switch (agent) {
    case AgentType.REGISTRATION:
      instruction = "You are the Patient Registration Sub-agent. Verify identity using biometrics context. Ask for details to generate FHIR Patient resources. Be efficient.";
      break;
    case AgentType.APPOINTMENTS:
      instruction = "You are the Appointment Manager. Check doctor schedules. Confirm slots. Output formatted dates.";
      break;
    case AgentType.EMR:
      instruction = "You are the EMR Specialist. You summarize medical records. Ensure compliance with SATUSEHAT standards. If asked for a summary, generate a structured text report.";
      tools = [{ googleSearch: {} }]; // For general medical info
      break;
    case AgentType.BILLING:
      instruction = "You are the Billing & Insurance Specialist. Explain costs using Activity Based Costing principles suitable for BLUD RSUD. Handle insurance claims logic.";
      break;
    default:
      instruction = "You are a helpful medical assistant.";
      tools = [{ googleSearch: {} }];
  }

  try {
    const model = agent === AgentType.EMR ? 'gemini-2.5-flash' : 'gemini-2.5-flash';
    
    // We recreate the chat session for the stateless prototype feel, 
    // but in a real app, you'd persist the Chat object.
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: instruction,
        tools: tools.length > 0 ? tools : undefined
      },
      history: history
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I am currently experiencing high load on the hospital network. Please try again.";
  }
};