
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), ".env") });
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

// Notespace API configuration
const API_URL = process.env.NOTESPACE_API_URL || "http://localhost:5001";
const API_TOKEN = process.env.NOTESPACE_API_TOKEN;

if (!API_TOKEN) {
  throw new Error("Missing Notespace API token in .env");
}

// Create MCP server
const server = new McpServer({
  name: "notespace-mcp-server",
  version: "1.0.0",
});

// Helper function to communicate with Notespace backend
async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_TOKEN}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `API error: ${response.status}`);
  }

  return data;
}

// TOOL 1: Create a note
server.registerTool(
  "create_note",
  {
    description: "Create a new note in Notespace",
    inputSchema: {
      title: z.string().trim().min(1).max(100),
      content: z.string().trim().min(1),
    },
  },
  async ({ title, content }) => {
    const note = await apiRequest("/api/notes", {
      method: "POST",
      body: JSON.stringify({ title, content }),
    });

    return {
      content: [
        {
          type: "text",
          text: `Note created successfully:\n${JSON.stringify(note, null, 2)}`,
        },
      ],
    };
  }
);

// TOOL 2: Search notes
server.registerTool(
  "search_notes",
  {
    description: "Search your Notespace notes by title or content",
    inputSchema: {
      query: z.string().trim().min(1),
    },
  },
  async ({ query }) => {
    const result = await apiRequest("/api/notes");

    const notes = Array.isArray(result) ? result : result.notes;

    const matches = notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query.toLowerCase()) ||
        note.content.toLowerCase().includes(query.toLowerCase())
    );

    return {
      content: [
        {
          type: "text",
          text: matches.length
            ? JSON.stringify(matches, null, 2)
            : "No matching notes found.",
        },
      ],
    };
  }
);

// TOOL 3: Update a note
server.registerTool(
    "update_note",
    {
      description: "Update an existing note in Notespace",
      inputSchema: {
        id: z.number().int().positive(),
        title: z.string().trim().min(1).max(100),
        content: z.string().trim().min(1),
      },
    },
    async ({ id, title, content }) => {
      const note = await apiRequest(`/api/notes/${id}`, {
        method: "PUT",
        body: JSON.stringify({ title, content }),
      });
  
      return {
        content: [
          {
            type: "text",
            text: `Note updated successfully:\n${JSON.stringify(note, null, 2)}`,
          },
        ],
      };
    }
  );

  // TOOL 4: Delete a note
server.registerTool(
    "delete_note",
    {
      description: "Delete an existing note from Notespace",
      inputSchema: {
        id: z.number().int().positive(),
      },
    },
    async ({ id }) => {
      const result = await apiRequest(`/api/notes/${id}`, {
        method: "DELETE",
      });
  
      return {
        content: [
          {
            type: "text",
            text: `Note deleted successfully:\n${JSON.stringify(result, null, 2)}`,
          },
        ],
      };
    }
  );

// Start MCP server
const transport = new StdioServerTransport();
await server.connect(transport);
