import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { PlaneClient } from "./lib/client.js";
import { loadConfig, getActiveInstance } from "./lib/config.js";

// ── Bootstrap ────────────────────────────────────────────────────────────

function getClient(): { client: PlaneClient; workspace: string } {
  const config = loadConfig();
  const instance = getActiveInstance(config);
  return {
    client: new PlaneClient(instance.url, instance.api_key),
    workspace: instance.workspace,
  };
}

function text(content: string) {
  return { content: [{ type: "text" as const, text: content }] };
}

function json(data: unknown) {
  return text(JSON.stringify(data, null, 2));
}

// ── Server ───────────────────────────────────────────────────────────────

const server = new McpServer({
  name: "monoplane",
  version: "0.1.0",
});

// ── Auth / User ──────────────────────────────────────────────────────────

server.registerTool(
  "plane_get_me",
  {
    description: "Get the current authenticated Plane user",
    inputSchema: {},
  },
  async () => {
    const { client } = getClient();
    const user = await client.get<Record<string, unknown>>("/users/me/");
    return json(user);
  }
);

// ── Projects ─────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_projects",
  {
    description: "List all projects in the workspace",
    inputSchema: {
      per_page: z.number().min(1).max(100).optional().describe("Results per page (default 20, max 100)"),
      cursor: z.string().optional().describe("Pagination cursor for next page"),
      order_by: z.string().optional().describe("Sort field, prefix with - for descending"),
    },
  },
  async ({ per_page, cursor, order_by }) => {
    const { client, workspace } = getClient();
    const params: Record<string, string | number> = {};
    if (per_page) params.per_page = per_page;
    if (cursor) params.cursor = cursor;
    if (order_by) params.order_by = order_by;
    const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&");
    const path = `/workspaces/${workspace}/projects/${qs ? `?${qs}` : ""}`;
    const res = await client.get(path);
    return json(res);
  }
);

server.registerTool(
  "plane_create_project",
  {
    description: "Create a new project in the workspace",
    inputSchema: {
      name: z.string().describe("Project name"),
      identifier: z.string().describe("Short identifier (e.g. PROJ) — must be unique in workspace"),
      description: z.string().optional().describe("Project description"),
    },
  },
  async ({ name, identifier, description }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name, identifier: identifier.toUpperCase() };
    if (description) body.description = description;
    const project = await client.post(`/workspaces/${workspace}/projects/`, body);
    return json(project);
  }
);

server.registerTool(
  "plane_get_project",
  {
    description: "Get details of a specific project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const project = await client.get(`/workspaces/${workspace}/projects/${project_id}/`);
    return json(project);
  }
);

server.registerTool(
  "plane_update_project",
  {
    description: "Update a project's properties",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().optional().describe("New project name"),
      description: z.string().optional().describe("New description"),
    },
  },
  async ({ project_id, name, description }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    if (name) body.name = name;
    if (description) body.description = description;
    const project = await client.patch(`/workspaces/${workspace}/projects/${project_id}/`, body);
    return json(project);
  }
);

server.registerTool(
  "plane_delete_project",
  {
    description: "Delete a project permanently",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/`);
    return text("Project deleted successfully.");
  }
);

server.registerTool(
  "plane_archive_project",
  {
    description: "Archive a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    await client.post(`/workspaces/${workspace}/projects/${project_id}/archive/`);
    return text("Project archived successfully.");
  }
);

server.registerTool(
  "plane_unarchive_project",
  {
    description: "Unarchive a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    await client.post(`/workspaces/${workspace}/projects/${project_id}/unarchive/`);
    return text("Project unarchived successfully.");
  }
);

// ── Work Items (Issues) ──────────────────────────────────────────────────

server.registerTool(
  "plane_list_issues",
  {
    description: "List work items (issues) in a project. By default expands state, assignees, and labels so you get full details (names, colors) instead of raw UUIDs.",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      per_page: z.number().min(1).max(100).optional().describe("Results per page"),
      cursor: z.string().optional().describe("Pagination cursor"),
      order_by: z.string().optional().describe("Sort field"),
      expand: z.string().optional().describe("Expand related fields — defaults to 'state,assignees,labels' for readable output"),
    },
  },
  async ({ project_id, per_page, cursor, order_by, expand }) => {
    const { client, workspace } = getClient();
    const params: Record<string, string | number> = {
      expand: expand ?? "state,assignees,labels",
    };
    if (per_page) params.per_page = per_page;
    if (cursor) params.cursor = cursor;
    if (order_by) params.order_by = order_by;
    const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&");
    const path = `/workspaces/${workspace}/projects/${project_id}/work-items/?${qs}`;
    const res = await client.get(path);
    return json(res);
  }
);

server.registerTool(
  "plane_create_issue",
  {
    description: "Create a new work item (issue) in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().describe("Work item title"),
      description_html: z.string().optional().describe("Description in HTML"),
      priority: z.enum(["urgent", "high", "medium", "low", "none"]).optional().describe("Priority level"),
      state: z.string().optional().describe("State UUID"),
      assignees: z.array(z.string()).optional().describe("Array of assignee user UUIDs"),
      labels: z.array(z.string()).optional().describe("Array of label UUIDs"),
      parent: z.string().optional().describe("Parent work item UUID"),
      start_date: z.string().optional().describe("Start date (YYYY-MM-DD)"),
      target_date: z.string().optional().describe("Due date (YYYY-MM-DD)"),
      estimate_point: z.string().optional().describe("Estimate point value"),
    },
  },
  async ({ project_id, name, description_html, priority, state, assignees, labels, parent, start_date, target_date, estimate_point }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name };
    if (description_html) body.description_html = description_html;
    if (priority) body.priority = priority;
    if (state) body.state = state;
    if (assignees) body.assignees = assignees;
    if (labels) body.labels = labels;
    if (parent) body.parent = parent;
    if (start_date) body.start_date = start_date;
    if (target_date) body.target_date = target_date;
    if (estimate_point) body.estimate_point = estimate_point;
    const issue = await client.post(`/workspaces/${workspace}/projects/${project_id}/work-items/`, body);
    return json(issue);
  }
);

server.registerTool(
  "plane_get_issue",
  {
    description: "Get details of a specific work item. By default expands state, assignees, and labels for readable output.",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
      expand: z.string().optional().describe("Expand related fields — defaults to 'state,assignees,labels'"),
    },
  },
  async ({ project_id, issue_id, expand }) => {
    const { client, workspace } = getClient();
    const qs = `?expand=${expand ?? "state,assignees,labels"}`;
    const issue = await client.get(`/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/${qs}`);
    return json(issue);
  }
);

server.registerTool(
  "plane_update_issue",
  {
    description: "Update a work item's properties",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
      name: z.string().optional().describe("New title"),
      description_html: z.string().optional().describe("New description (HTML)"),
      priority: z.enum(["urgent", "high", "medium", "low", "none"]).optional().describe("New priority"),
      state: z.string().optional().describe("New state UUID"),
      assignees: z.array(z.string()).optional().describe("New assignee UUIDs"),
      labels: z.array(z.string()).optional().describe("New label UUIDs"),
      parent: z.string().optional().describe("New parent UUID"),
      start_date: z.string().optional().describe("New start date (YYYY-MM-DD)"),
      target_date: z.string().optional().describe("New due date (YYYY-MM-DD)"),
      estimate_point: z.string().optional().describe("New estimate points"),
    },
  },
  async ({ project_id, issue_id, ...fields }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined) body[key] = val;
    }
    const issue = await client.patch(`/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/`, body);
    return json(issue);
  }
);

server.registerTool(
  "plane_delete_issue",
  {
    description: "Delete a work item permanently",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
    },
  },
  async ({ project_id, issue_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/`);
    return text("Work item deleted successfully.");
  }
);

server.registerTool(
  "plane_search_issues",
  {
    description: "Search work items in a project by text query. Expands state, assignees, and labels by default.",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      query: z.string().describe("Search query text"),
    },
  },
  async ({ project_id, query }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/work-items/search/?search=${encodeURIComponent(query)}&expand=state,assignees,labels`);
    return json(res);
  }
);

// ── States ───────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_states",
  {
    description: "List work item states in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/states/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_state",
  {
    description: "Create a new work item state",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().describe("State name"),
      color: z.string().describe("Hex color (e.g. #ff0000)"),
      group: z.enum(["backlog", "unstarted", "started", "completed", "cancelled", "triage"]).optional().describe("State group"),
      description: z.string().optional().describe("State description"),
    },
  },
  async ({ project_id, name, color, group, description }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name, color };
    if (group) body.group = group;
    if (description) body.description = description;
    const state = await client.post(`/workspaces/${workspace}/projects/${project_id}/states/`, body);
    return json(state);
  }
);

server.registerTool(
  "plane_update_state",
  {
    description: "Update a work item state",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      state_id: z.string().describe("State UUID"),
      name: z.string().optional().describe("New name"),
      color: z.string().optional().describe("New hex color"),
      group: z.enum(["backlog", "unstarted", "started", "completed", "cancelled", "triage"]).optional().describe("New group"),
      description: z.string().optional().describe("New description"),
    },
  },
  async ({ project_id, state_id, ...fields }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined) body[key] = val;
    }
    const state = await client.patch(`/workspaces/${workspace}/projects/${project_id}/states/${state_id}/`, body);
    return json(state);
  }
);

server.registerTool(
  "plane_delete_state",
  {
    description: "Delete a work item state (cannot delete default or in-use states)",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      state_id: z.string().describe("State UUID"),
    },
  },
  async ({ project_id, state_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/states/${state_id}/`);
    return text("State deleted successfully.");
  }
);

// ── Labels ───────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_labels",
  {
    description: "List labels in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/labels/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_label",
  {
    description: "Create a new label in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().describe("Label name"),
      color: z.string().optional().describe("Hex color"),
      description: z.string().optional().describe("Label description"),
      parent: z.string().optional().describe("Parent label UUID for hierarchy"),
    },
  },
  async ({ project_id, name, color, description, parent }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name };
    if (color) body.color = color;
    if (description) body.description = description;
    if (parent) body.parent = parent;
    const label = await client.post(`/workspaces/${workspace}/projects/${project_id}/labels/`, body);
    return json(label);
  }
);

server.registerTool(
  "plane_update_label",
  {
    description: "Update a label",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      label_id: z.string().describe("Label UUID"),
      name: z.string().optional().describe("New name"),
      color: z.string().optional().describe("New color"),
      description: z.string().optional().describe("New description"),
    },
  },
  async ({ project_id, label_id, ...fields }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined) body[key] = val;
    }
    const label = await client.patch(`/workspaces/${workspace}/projects/${project_id}/labels/${label_id}/`, body);
    return json(label);
  }
);

server.registerTool(
  "plane_delete_label",
  {
    description: "Delete a label permanently",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      label_id: z.string().describe("Label UUID"),
    },
  },
  async ({ project_id, label_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/labels/${label_id}/`);
    return text("Label deleted successfully.");
  }
);

// ── Cycles ───────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_cycles",
  {
    description: "List cycles (sprints) in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      cycle_view: z.enum(["current", "upcoming", "completed", "draft", "all"]).optional().describe("Filter by cycle status"),
    },
  },
  async ({ project_id, cycle_view }) => {
    const { client, workspace } = getClient();
    const qs = cycle_view ? `?cycle_view=${cycle_view}` : "";
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/cycles/${qs}`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_cycle",
  {
    description: "Create a new cycle (sprint)",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().describe("Cycle name"),
      description: z.string().optional().describe("Cycle description"),
      start_date: z.string().optional().describe("Start date (YYYY-MM-DD)"),
      end_date: z.string().optional().describe("End date (YYYY-MM-DD)"),
    },
  },
  async ({ project_id, name, description, start_date, end_date }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name };
    if (description) body.description = description;
    if (start_date) body.start_date = start_date;
    if (end_date) body.end_date = end_date;
    const cycle = await client.post(`/workspaces/${workspace}/projects/${project_id}/cycles/`, body);
    return json(cycle);
  }
);

server.registerTool(
  "plane_get_cycle",
  {
    description: "Get details of a specific cycle including issue statistics",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      cycle_id: z.string().describe("Cycle UUID"),
    },
  },
  async ({ project_id, cycle_id }) => {
    const { client, workspace } = getClient();
    const cycle = await client.get(`/workspaces/${workspace}/projects/${project_id}/cycles/${cycle_id}/`);
    return json(cycle);
  }
);

server.registerTool(
  "plane_update_cycle",
  {
    description: "Update a cycle",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      cycle_id: z.string().describe("Cycle UUID"),
      name: z.string().optional().describe("New name"),
      description: z.string().optional().describe("New description"),
      start_date: z.string().optional().describe("New start date"),
      end_date: z.string().optional().describe("New end date"),
    },
  },
  async ({ project_id, cycle_id, ...fields }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined) body[key] = val;
    }
    const cycle = await client.put(`/workspaces/${workspace}/projects/${project_id}/cycles/${cycle_id}/`, body);
    return json(cycle);
  }
);

server.registerTool(
  "plane_delete_cycle",
  {
    description: "Delete a cycle",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      cycle_id: z.string().describe("Cycle UUID"),
    },
  },
  async ({ project_id, cycle_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/cycles/${cycle_id}/`);
    return text("Cycle deleted successfully.");
  }
);

server.registerTool(
  "plane_add_issues_to_cycle",
  {
    description: "Add work items to a cycle",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      cycle_id: z.string().describe("Cycle UUID"),
      issues: z.array(z.string()).describe("Array of work item UUIDs to add"),
    },
  },
  async ({ project_id, cycle_id, issues }) => {
    const { client, workspace } = getClient();
    await client.post(`/workspaces/${workspace}/projects/${project_id}/cycles/${cycle_id}/cycle-issues/`, { issues });
    return text(`Added ${issues.length} work item(s) to cycle.`);
  }
);

server.registerTool(
  "plane_remove_issue_from_cycle",
  {
    description: "Remove a work item from a cycle",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      cycle_id: z.string().describe("Cycle UUID"),
      issue_id: z.string().describe("Work item UUID to remove"),
    },
  },
  async ({ project_id, cycle_id, issue_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/cycles/${cycle_id}/cycle-issues/${issue_id}/`);
    return text("Work item removed from cycle.");
  }
);

// ── Modules ──────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_modules",
  {
    description: "List modules in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/modules/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_module",
  {
    description: "Create a new module",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().describe("Module name"),
      description: z.string().optional().describe("Module description"),
      status: z.enum(["backlog", "planned", "in-progress", "paused", "completed", "cancelled"]).optional().describe("Module status"),
      start_date: z.string().optional().describe("Start date (YYYY-MM-DD)"),
      target_date: z.string().optional().describe("Target date (YYYY-MM-DD)"),
      lead: z.string().optional().describe("Lead user UUID"),
      members: z.array(z.string()).optional().describe("Member user UUIDs"),
    },
  },
  async ({ project_id, name, description, status, start_date, target_date, lead, members }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name };
    if (description) body.description = description;
    if (status) body.status = status;
    if (start_date) body.start_date = start_date;
    if (target_date) body.target_date = target_date;
    if (lead) body.lead = lead;
    if (members) body.members = members;
    const mod = await client.post(`/workspaces/${workspace}/projects/${project_id}/modules/`, body);
    return json(mod);
  }
);

server.registerTool(
  "plane_get_module",
  {
    description: "Get details of a specific module including issue statistics",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      module_id: z.string().describe("Module UUID"),
    },
  },
  async ({ project_id, module_id }) => {
    const { client, workspace } = getClient();
    const mod = await client.get(`/workspaces/${workspace}/projects/${project_id}/modules/${module_id}/`);
    return json(mod);
  }
);

server.registerTool(
  "plane_update_module",
  {
    description: "Update a module",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      module_id: z.string().describe("Module UUID"),
      name: z.string().optional().describe("New name"),
      description: z.string().optional().describe("New description"),
      status: z.enum(["backlog", "planned", "in-progress", "paused", "completed", "cancelled"]).optional().describe("New status"),
      start_date: z.string().optional().describe("New start date"),
      target_date: z.string().optional().describe("New target date"),
      lead: z.string().optional().describe("New lead user UUID"),
      members: z.array(z.string()).optional().describe("New member UUIDs"),
    },
  },
  async ({ project_id, module_id, ...fields }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined) body[key] = val;
    }
    const mod = await client.patch(`/workspaces/${workspace}/projects/${project_id}/modules/${module_id}/`, body);
    return json(mod);
  }
);

server.registerTool(
  "plane_delete_module",
  {
    description: "Delete a module",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      module_id: z.string().describe("Module UUID"),
    },
  },
  async ({ project_id, module_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/modules/${module_id}/`);
    return text("Module deleted successfully.");
  }
);

server.registerTool(
  "plane_add_issues_to_module",
  {
    description: "Add work items to a module",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      module_id: z.string().describe("Module UUID"),
      issues: z.array(z.string()).describe("Array of work item UUIDs to add"),
    },
  },
  async ({ project_id, module_id, issues }) => {
    const { client, workspace } = getClient();
    await client.post(`/workspaces/${workspace}/projects/${project_id}/modules/${module_id}/module-issues/`, { issues });
    return text(`Added ${issues.length} work item(s) to module.`);
  }
);

server.registerTool(
  "plane_remove_issue_from_module",
  {
    description: "Remove a work item from a module",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      module_id: z.string().describe("Module UUID"),
      issue_id: z.string().describe("Work item UUID to remove"),
    },
  },
  async ({ project_id, module_id, issue_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/modules/${module_id}/module-issues/${issue_id}/`);
    return text("Work item removed from module.");
  }
);

// ── Comments ─────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_comments",
  {
    description: "List comments on a work item",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
    },
  },
  async ({ project_id, issue_id }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/comments/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_comment",
  {
    description: "Add a comment to a work item",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
      comment_html: z.string().describe("Comment content in HTML (e.g. <p>Looks good!</p>)"),
      access: z.enum(["INTERNAL", "EXTERNAL"]).optional().describe("Comment visibility (default INTERNAL)"),
    },
  },
  async ({ project_id, issue_id, comment_html, access }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { comment_html };
    if (access) body.access = access;
    const comment = await client.post(`/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/comments/`, body);
    return json(comment);
  }
);

server.registerTool(
  "plane_update_comment",
  {
    description: "Update a comment",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
      comment_id: z.string().describe("Comment UUID"),
      comment_html: z.string().describe("New comment content in HTML"),
    },
  },
  async ({ project_id, issue_id, comment_id, comment_html }) => {
    const { client, workspace } = getClient();
    const comment = await client.patch(
      `/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/comments/${comment_id}/`,
      { comment_html }
    );
    return json(comment);
  }
);

server.registerTool(
  "plane_delete_comment",
  {
    description: "Delete a comment",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
      comment_id: z.string().describe("Comment UUID"),
    },
  },
  async ({ project_id, issue_id, comment_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/comments/${comment_id}/`);
    return text("Comment deleted successfully.");
  }
);

// ── Activity ─────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_activity",
  {
    description: "List activity history for a work item",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      issue_id: z.string().describe("Work item UUID"),
    },
  },
  async ({ project_id, issue_id }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/work-items/${issue_id}/activity/`);
    return json(res);
  }
);

// ── Pages ────────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_pages",
  {
    description: "List pages (workspace wiki pages, or project pages if project_id provided)",
    inputSchema: {
      project_id: z.string().optional().describe("Project UUID (omit for workspace pages)"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const path = project_id
      ? `/workspaces/${workspace}/projects/${project_id}/pages/`
      : `/workspaces/${workspace}/pages/`;
    const res = await client.get(path);
    return json(res);
  }
);

server.registerTool(
  "plane_create_page",
  {
    description: "Create a new page",
    inputSchema: {
      name: z.string().describe("Page name"),
      description_html: z.string().optional().describe("Page content (HTML)"),
      project_id: z.string().optional().describe("Project UUID (omit for workspace page)"),
    },
  },
  async ({ name, description_html, project_id }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name };
    if (description_html) body.description_html = description_html;
    const path = project_id
      ? `/workspaces/${workspace}/projects/${project_id}/pages/`
      : `/workspaces/${workspace}/pages/`;
    const page = await client.post(path, body);
    return json(page);
  }
);

server.registerTool(
  "plane_get_page",
  {
    description: "Get a specific page",
    inputSchema: {
      page_id: z.string().describe("Page UUID"),
      project_id: z.string().optional().describe("Project UUID (omit for workspace page)"),
    },
  },
  async ({ page_id, project_id }) => {
    const { client, workspace } = getClient();
    const path = project_id
      ? `/workspaces/${workspace}/projects/${project_id}/pages/${page_id}/`
      : `/workspaces/${workspace}/pages/${page_id}/`;
    const page = await client.get(path);
    return json(page);
  }
);

// ── Members ──────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_members",
  {
    description: "List workspace members (or project members if project_id provided)",
    inputSchema: {
      project_id: z.string().optional().describe("Project UUID (omit for workspace members)"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const path = project_id
      ? `/workspaces/${workspace}/projects/${project_id}/project-members/`
      : `/workspaces/${workspace}/members/`;
    const res = await client.get(path);
    return json(res);
  }
);

// ── Invitations ──────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_invitations",
  {
    description: "List pending workspace invitations",
    inputSchema: {},
  },
  async () => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/invitations/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_invitation",
  {
    description: "Invite a user to the workspace",
    inputSchema: {
      email: z.string().describe("User email to invite"),
      role: z.number().optional().describe("Role: 20=Admin, 15=Member, 10=Viewer, 5=Guest (default 15)"),
    },
  },
  async ({ email, role }) => {
    const { client, workspace } = getClient();
    const invitation = await client.post(`/workspaces/${workspace}/invitations/`, {
      emails: [{ email, role: role || 15 }],
    });
    return json(invitation);
  }
);

server.registerTool(
  "plane_delete_invitation",
  {
    description: "Revoke a pending invitation",
    inputSchema: {
      invitation_id: z.string().describe("Invitation UUID"),
    },
  },
  async ({ invitation_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/invitations/${invitation_id}/`);
    return text("Invitation revoked.");
  }
);

// ── Customers ────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_customers",
  {
    description: "List customers in the workspace",
    inputSchema: {},
  },
  async () => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/customers/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_customer",
  {
    description: "Add a new customer",
    inputSchema: {
      name: z.string().describe("Customer name"),
      email: z.string().optional().describe("Customer email"),
      description: z.string().optional().describe("Customer description"),
      domain: z.string().optional().describe("Customer domain"),
    },
  },
  async ({ name, email, description, domain }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name };
    if (email) body.email = email;
    if (description) body.description = description;
    if (domain) body.domain = domain;
    const customer = await client.post(`/workspaces/${workspace}/customers/`, body);
    return json(customer);
  }
);

server.registerTool(
  "plane_get_customer",
  {
    description: "Get customer details",
    inputSchema: {
      customer_id: z.string().describe("Customer UUID"),
    },
  },
  async ({ customer_id }) => {
    const { client, workspace } = getClient();
    const customer = await client.get(`/workspaces/${workspace}/customers/${customer_id}/`);
    return json(customer);
  }
);

server.registerTool(
  "plane_update_customer",
  {
    description: "Update a customer",
    inputSchema: {
      customer_id: z.string().describe("Customer UUID"),
      name: z.string().optional().describe("New name"),
      email: z.string().optional().describe("New email"),
      description: z.string().optional().describe("New description"),
      domain: z.string().optional().describe("New domain"),
    },
  },
  async ({ customer_id, ...fields }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined) body[key] = val;
    }
    const customer = await client.patch(`/workspaces/${workspace}/customers/${customer_id}/`, body);
    return json(customer);
  }
);

server.registerTool(
  "plane_delete_customer",
  {
    description: "Delete a customer",
    inputSchema: {
      customer_id: z.string().describe("Customer UUID"),
    },
  },
  async ({ customer_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/customers/${customer_id}/`);
    return text("Customer deleted successfully.");
  }
);

// ── Custom Properties ────────────────────────────────────────────────────

server.registerTool(
  "plane_list_properties",
  {
    description: "List custom properties in the workspace",
    inputSchema: {},
  },
  async () => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/properties/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_property",
  {
    description: "Create a custom property",
    inputSchema: {
      display_name: z.string().describe("Property display name"),
      property_type: z.string().describe("Type: text, number, select, multi_select, date, checkbox, url, email, file"),
      description: z.string().optional().describe("Property description"),
      is_required: z.boolean().optional().describe("Whether this property is required"),
    },
  },
  async ({ display_name, property_type, description, is_required }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { display_name, property_type };
    if (description) body.description = description;
    if (is_required !== undefined) body.is_required = is_required;
    const prop = await client.post(`/workspaces/${workspace}/properties/`, body);
    return json(prop);
  }
);

server.registerTool(
  "plane_delete_property",
  {
    description: "Delete a custom property",
    inputSchema: {
      property_id: z.string().describe("Property UUID"),
    },
  },
  async ({ property_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/properties/${property_id}/`);
    return text("Property deleted successfully.");
  }
);

// ── Work Item Types ──────────────────────────────────────────────────────

server.registerTool(
  "plane_list_issue_types",
  {
    description: "List work item types in the workspace",
    inputSchema: {},
  },
  async () => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/issue-types/`);
    return json(res);
  }
);

// ── Estimates ────────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_estimates",
  {
    description: "List estimates in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/estimates/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_estimate",
  {
    description: "Create an estimate configuration",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().describe("Estimate name"),
      description: z.string().optional().describe("Description"),
      type: z.enum(["categories", "points", "time"]).optional().describe("Estimate type (default: points)"),
    },
  },
  async ({ project_id, name, description, type }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name, type: type || "points" };
    if (description) body.description = description;
    const estimate = await client.post(`/workspaces/${workspace}/projects/${project_id}/estimates/`, body);
    return json(estimate);
  }
);

server.registerTool(
  "plane_delete_estimate",
  {
    description: "Delete an estimate configuration",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      estimate_id: z.string().describe("Estimate UUID"),
    },
  },
  async ({ project_id, estimate_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/estimates/${estimate_id}/`);
    return text("Estimate deleted successfully.");
  }
);

// ── Intake Issues ────────────────────────────────────────────────────────

server.registerTool(
  "plane_list_intake_issues",
  {
    description: "List intake issues (triage inbox) in a project",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
    },
  },
  async ({ project_id }) => {
    const { client, workspace } = getClient();
    const res = await client.get(`/workspaces/${workspace}/projects/${project_id}/intake-issues/`);
    return json(res);
  }
);

server.registerTool(
  "plane_create_intake_issue",
  {
    description: "Create an intake issue for triage",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      name: z.string().describe("Issue title"),
      description_html: z.string().optional().describe("Description (HTML)"),
      priority: z.enum(["urgent", "high", "medium", "low", "none"]).optional().describe("Priority"),
      source: z.string().optional().describe("Source identifier"),
    },
  },
  async ({ project_id, name, description_html, priority, source }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = { name };
    if (description_html) body.description_html = description_html;
    if (priority) body.priority = priority;
    if (source) body.source = source;
    const issue = await client.post(`/workspaces/${workspace}/projects/${project_id}/intake-issues/`, body);
    return json(issue);
  }
);

server.registerTool(
  "plane_update_intake_issue",
  {
    description: "Update an intake issue (e.g., accept, reject, snooze)",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      intake_id: z.string().describe("Intake issue UUID"),
      name: z.string().optional().describe("New title"),
      status: z.number().optional().describe("Status: -2=Pending, -1=Rejected, 0=Snoozed, 1=Accepted, 2=Duplicate"),
      priority: z.enum(["urgent", "high", "medium", "low", "none"]).optional().describe("New priority"),
    },
  },
  async ({ project_id, intake_id, ...fields }) => {
    const { client, workspace } = getClient();
    const body: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined) body[key] = val;
    }
    const issue = await client.patch(`/workspaces/${workspace}/projects/${project_id}/intake-issues/${intake_id}/`, body);
    return json(issue);
  }
);

server.registerTool(
  "plane_delete_intake_issue",
  {
    description: "Delete an intake issue",
    inputSchema: {
      project_id: z.string().describe("Project UUID"),
      intake_id: z.string().describe("Intake issue UUID"),
    },
  },
  async ({ project_id, intake_id }) => {
    const { client, workspace } = getClient();
    await client.delete(`/workspaces/${workspace}/projects/${project_id}/intake-issues/${intake_id}/`);
    return text("Intake issue deleted successfully.");
  }
);

// ── Start server ─────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Monoplane MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in MCP server:", error);
  process.exit(1);
});
