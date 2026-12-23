"use client";

import { useEffect } from "react";

interface WebMcpExecuteContext {
  signal?: AbortSignal;
}

interface WebMcpToolResult {
  content: Array<{ type: "text"; text: string }>;
}

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (
    args: Record<string, unknown>,
    context?: WebMcpExecuteContext
  ) => Promise<WebMcpToolResult>;
}

interface ModelContextApi {
  registerTool?: (tool: WebMcpToolDefinition) => void | Promise<void>;
  unregisterTool?: (name: string) => void;
}

declare global {
  interface Navigator {
    modelContext?: ModelContextApi;
  }
  interface Document {
    modelContext?: ModelContextApi;
  }
}

export default function WebMcpTools() {
  useEffect(() => {
    const modelContext =
      (typeof navigator !== "undefined" ? navigator.modelContext : undefined) ??
      (typeof document !== "undefined" ? document.modelContext : undefined);

    if (!modelContext || typeof modelContext.registerTool !== "function") {
      return;
    }

    const tools: WebMcpToolDefinition[] = [
      {
        name: "get_studio_services",
        description:
          "List Color Vision's two design specialization pillars (UI/UX & Digital Product Design, Brand Identity & Visual Communication) and direct URLs.",
        inputSchema: {
          type: "object",
          properties: {},
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true },
        execute: async () => ({
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  studio: "Color Vision",
                  location: "Colombo, Sri Lanka",
                  email: "info@colorvision.lk",
                  pillars: [
                    {
                      name: "UI/UX & Digital Product Design",
                      url: "/services/ui-ux-product-design",
                      capabilities: [
                        "Web UI Design",
                        "Mobile App Design",
                        "UX Research",
                        "Digital Product Design",
                        "Design Systems",
                      ],
                    },
                    {
                      name: "Brand Identity & Visual Communication",
                      url: "/services/brand-identity-visual-communication",
                      capabilities: [
                        "Logo Design",
                        "Brand Identity Systems",
                        "Product Packaging",
                        "Social Media Design",
                        "Graphic Design",
                      ],
                    },
                  ],
                },
                null,
                2
              ),
            },
          ],
        }),
      },
      {
        name: "get_site_guide",
        description:
          "Fetch Color Vision's llms.txt markdown index containing live pages, service pillars, case studies, and contact channels.",
        inputSchema: {
          type: "object",
          properties: {},
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true },
        execute: async (_args, context) => {
          const res = await fetch("/llms.txt", { signal: context?.signal });
          const text = await res.text();
          return {
            content: [{ type: "text", text }],
          };
        },
      },
      {
        name: "submit_project_inquiry",
        description:
          "Submit a project inquiry to Color Vision on behalf of the user via POST /api/contact.",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Full name (2-100 characters)" },
            email: { type: "string", description: "Valid reply email address" },
            company: { type: "string", description: "Optional company or organization name" },
            service: { type: "string", description: "Requested design service category" },
            budget: { type: "string", description: "Optional estimated budget range" },
            timeline: { type: "string", description: "Optional target timeline" },
            details: { type: "string", description: "Project description (10-5000 characters)" },
          },
          required: ["name", "email", "service", "details"],
          additionalProperties: false,
        },
        execute: async (args, context) => {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(args),
            signal: context?.signal,
          });
          const json = await res.json();
          return {
            content: [{ type: "text", text: JSON.stringify(json) }],
          };
        },
      },
    ];

    for (const tool of tools) {
      try {
        void Promise.resolve(modelContext.registerTool(tool)).catch(() => undefined);
      } catch {
        // Ignore duplicate tool registrations across client transitions
      }
    }

    return () => {
      if (typeof modelContext.unregisterTool === "function") {
        for (const tool of tools) {
          try {
            modelContext.unregisterTool(tool.name);
          } catch {
            // Safe cleanup ignore
          }
        }
      }
    };
  }, []);

  return null;
}
