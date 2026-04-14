/** Common fields on most Plane resources */
export interface BaseResource {
  id: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface Project extends BaseResource {
  name: string;
  identifier: string;
  description: string;
  network: number;
  project_lead: string | null;
  default_assignee: string | null;
  total_members: number;
  is_member: boolean;
  member_role: number | null;
  module_view: boolean;
  cycle_view: boolean;
  page_view: boolean;
  issue_views_view: boolean;
  intake_view: boolean;
  cover_image: string | null;
  emoji: string | null;
  archive_in: number;
  close_in: number;
  default_state: string | null;
  estimate: string | null;
  total_cycles: number;
  total_modules: number;
  is_deployed: boolean;
}

export interface WorkItem extends BaseResource {
  name: string;
  description_html: string | null;
  description_stripped: string | null;
  priority: "urgent" | "high" | "medium" | "low" | "none";
  start_date: string | null;
  target_date: string | null;
  sequence_id: number;
  sort_order: number;
  completed_at: string | null;
  archived_at: string | null;
  is_draft: boolean;
  estimate_point: number | null;
  state: string;
  assignees: string[];
  labels: string[];
  type: string | null;
  parent: string | null;
  module: string | null;
  project: string;
  workspace: string;
}

export interface State extends BaseResource {
  name: string;
  color: string;
  group: "backlog" | "unstarted" | "started" | "completed" | "cancelled" | "triage";
  sequence: number;
  default: boolean;
  is_triage: boolean;
  description: string;
  project: string;
  workspace: string;
}

export interface Label extends BaseResource {
  name: string;
  color: string;
  description: string;
  sort_order: number;
  parent: string | null;
  project: string;
  workspace: string;
}

export interface Cycle extends BaseResource {
  name: string;
  description: string;
  start_date: string | null;
  end_date: string | null;
  status: string;
  owned_by: string;
  sort_order: number;
  archived_at: string | null;
  total_issues: number;
  completed_issues: number;
  cancelled_issues: number;
  started_issues: number;
  unstarted_issues: number;
  backlog_issues: number;
  project: string;
  workspace: string;
}

export interface Module extends BaseResource {
  name: string;
  description: string;
  start_date: string | null;
  target_date: string | null;
  status: "backlog" | "planned" | "in-progress" | "paused" | "completed" | "cancelled";
  lead: string | null;
  members: string[];
  sort_order: number;
  archived_at: string | null;
  total_issues: number;
  completed_issues: number;
  cancelled_issues: number;
  started_issues: number;
  unstarted_issues: number;
  backlog_issues: number;
  project: string;
  workspace: string;
}

export interface Comment extends BaseResource {
  comment_html: string;
  comment_stripped: string;
  access: "INTERNAL" | "EXTERNAL";
  actor: { id: string; name?: string; display_name?: string; avatar?: string };
  parent: string | null;
}

export interface Activity extends BaseResource {
  verb: string;
  field: string | null;
  old_value: string | null;
  new_value: string | null;
  comment: string;
  actor: string;
  issue: string;
  project: string;
  workspace: string;
}

export interface Page extends BaseResource {
  name: string;
  description_html: string;
  owned_by: string;
  is_locked: boolean;
  archived_at: string | null;
  workspace: string;
  project?: string;
}

export interface Member {
  id: string;
  member: {
    id: string;
    display_name: string;
    email: string;
    avatar: string;
  };
  role: number;
  created_at: string;
}

export interface Invitation extends BaseResource {
  email: string;
  role: number;
  accepted: boolean;
  token: string;
  workspace: string;
}

export interface Customer extends BaseResource {
  name: string;
  email: string | null;
  description: string | null;
  domain: string | null;
  workspace: string;
}

export interface CustomProperty extends BaseResource {
  display_name: string;
  property_type: string;
  description: string;
  is_required: boolean;
  default_value: unknown;
  workspace: string;
}

export interface Estimate extends BaseResource {
  name: string;
  description: string;
  type: "categories" | "points" | "time";
  project: string;
  workspace: string;
}

export interface IntakeIssue extends BaseResource {
  name: string;
  description_html: string | null;
  priority: string;
  status: number; // -2=Pending, -1=Rejected, 0=Snoozed, 1=Accepted, 2=Duplicate
  source: string;
  project: string;
  workspace: string;
}

export interface Attachment extends BaseResource {
  asset: string;
  attributes: Record<string, unknown>;
  issue: string;
  project: string;
  workspace: string;
}
