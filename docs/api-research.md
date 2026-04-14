# Plane.so API Reference - Comprehensive Research

> Generated from https://developers.plane.so API documentation.
> Base URL: `https://api.plane.so`
> All endpoints prefixed with `/api/v1/`

---

## General API Information

### Authentication
- **API Key**: Header `X-API-Key: plane_api_<token>`
- **OAuth**: Header `Authorization: Bearer <oauth-access-token>`
- Generate keys at: Profile Settings > Personal Access Tokens

### Rate Limiting
- 60 requests/minute per API key
- Response headers: `X-RateLimit-Remaining`, `X-RateLimit-Reset` (UTC epoch)

### Pagination (Cursor-based)
- Format: `value:offset:is_prev`
- Query params: `per_page` (default 100, max 100), `cursor`
- Response envelope:
  ```json
  {
    "grouped_by": "string",
    "sub_grouped_by": "string",
    "total_count": 150,
    "next_cursor": "20:1:0",
    "prev_cursor": "20:0:0",
    "next_page_results": true,
    "prev_page_results": false,
    "count": 20,
    "total_pages": 8,
    "total_results": 150,
    "extra_stats": null,
    "results": []
  }
  ```

### Common Query Parameters
- `fields`: Comma-separated list for selective field retrieval
- `expand`: Include nested/related resource details (e.g., `?expand=assignees,state`)
- `order_by`: Field name; prefix with `-` for descending
- `per_page`: Results per page (default 20, max 100)
- `cursor`: Pagination cursor

### Content Type
- Requests: `application/json`
- Responses: `application/json`

### HTTP Status Codes
- 200 OK, 201 Created, 204 No Content
- 400 Bad Request, 401 Unauthorized, 404 Not Found, 429 Rate Limited, 500+ Server Error

---

## 1. Projects

**Scope (read):** `projects:read` | **Scope (write):** `projects:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{workspace_slug}/projects/` | Create project |
| GET    | `/api/v1/workspaces/{workspace_slug}/projects/` | List projects |
| GET    | `/api/v1/workspaces/{workspace_slug}/projects/{project_id}/` | Get project |
| PATCH  | `/api/v1/workspaces/{workspace_slug}/projects/{project_id}/` | Update project |
| POST   | `/api/v1/workspaces/{workspace_slug}/projects/{project_id}/archive/` | Archive project |
| POST   | `/api/v1/workspaces/{workspace_slug}/projects/{project_id}/unarchive/` | Unarchive project |
| DELETE | `/api/v1/workspaces/{workspace_slug}/projects/{project_id}/` | Delete project |

### Create Project - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Project name |
| `identifier` | string | **Yes** | Workspace-unique identifier (e.g., "PROJ") |
| `description` | string | No | Project description |
| `project_lead` | string (UUID) | No | Project lead user ID |
| `default_assignee` | string (UUID) | No | Default assignee user ID |
| `icon_prop` | object | No | Icon properties |
| `emoji` | string | No | Emoji for project |
| `cover_image` | string (URL) | No | Cover image URL |
| `module_view` | boolean | No | Enable module view |
| `cycle_view` | boolean | No | Enable cycle view |
| `issue_views_view` | boolean | No | Enable issue views |
| `page_view` | boolean | No | Enable page view |
| `intake_view` | boolean | No | Enable intake view |
| `guest_view_all_features` | boolean | No | Grant guests full feature access |
| `archive_in` | integer | No | Days until auto-archive |
| `close_in` | integer | No | Days until auto-close |
| `timezone` | string | No | IANA timezone format |
| `external_source` | string | No | External source identifier |
| `external_id` | string | No | External system ID |
| `is_issue_type_enabled` | boolean | No | Enable issue types |
| `is_time_tracking_enabled` | boolean | No | Enable time tracking |

### Update Project - Additional Fields (beyond create)

| Field | Type | Description |
|-------|------|-------------|
| `default_state` | string (UUID) | Default work item state |
| `estimate` | string (UUID) | Estimate identifier |

### Project Response Object

```json
{
  "id": "uuid",
  "name": "string",
  "description": "string",
  "identifier": "PROJ",
  "network": 2,
  "project_lead": "uuid",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Full Project Object Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `name` | string | Project name |
| `identifier` | string | Unique identifier code |
| `description` | string | Description |
| `workspace` | uuid | Auto-populated workspace ID |
| `network` | integer | 0=Secret, 2=Public |
| `project_lead` | uuid | Lead user ID |
| `default_assignee` | uuid | Default assignee |
| `total_members` | integer | Member count |
| `is_member` | boolean | Current user membership |
| `member_role` | integer | Current user's role |
| `module_view`, `cycle_view`, `inbox_view`, `page_view`, `issue_views_view` | boolean | Feature flags |
| `cover_image` | url | Cover image |
| `emoji` | string | Emoji |
| `icon_prop` | json | Icon properties |
| `archive_in` | integer | Auto-archive months (0-12) |
| `close_in` | integer | Auto-close months (0-12) |
| `default_state` | uuid | Default state |
| `estimate` | uuid | Estimate config |
| `total_cycles`, `total_modules` | integer | Counts |
| `is_deployed` | boolean | Deployment status |
| `created_at`, `updated_at` | timestamp | Timestamps |
| `created_by`, `updated_by` | uuid | User references |

### List Projects - Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `cursor` | string | Pagination cursor |
| `expand` | string | Comma-separated related fields |
| `fields` | string | Comma-separated field names |
| `order_by` | string | Sort field (prefix `-` for desc) |
| `per_page` | integer | Results per page (default 20, max 100) |

---

## 2. Work Items (Issues)

**Scope (read):** `projects.work_items:read` | **Scope (write):** `projects.work_items:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/` | Create work item |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/` | List work items |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{id}/` | Get work item |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{id}/` | Update work item |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{id}/` | Delete work item |

### Create Work Item - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Work item name/title |
| `description_html` | string | No | HTML description |
| `description_stripped` | string | No | Plain text description |
| `priority` | string | No | `urgent`, `high`, `medium`, `low`, `none` |
| `state` | string (UUID) | No | State ID |
| `assignees` | array[UUID] | No | Assigned user IDs |
| `labels` | array[UUID] | No | Label IDs |
| `type_id` | string | No | Work item type ID |
| `type` | string | No | Work item type |
| `parent` | string (UUID) | No | Parent work item ID |
| `point` | integer | No | Points |
| `estimate_point` | string | No | Estimate point value |
| `start_date` | string | No | Start date |
| `target_date` | string | No | Target/due date |
| `sequence_id` | integer | No | Sequence ID |
| `sort_order` | number | No | Sort order |
| `completed_at` | string | No | Completion timestamp |
| `archived_at` | string | No | Archive timestamp |
| `is_draft` | boolean | No | Draft status |
| `external_source` | string | No | External source |
| `external_id` | string | No | External ID |
| `created_by` | string (UUID) | No | Creator user ID |

### Work Item Response Object

```json
{
  "id": "uuid",
  "name": "Example Name",
  "description": "text",
  "sequence_id": 1,
  "priority": "high",
  "assignees": ["uuid"],
  "labels": ["uuid"],
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Full Work Item Object Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `name` | string | Title (required) |
| `description_html` | string | HTML description |
| `description_stripped` | string | Plain text |
| `description_binary` | string | Binary description |
| `priority` | string | none/urgent/high/medium/low |
| `start_date` | date | Start date |
| `target_date` | date | Due date |
| `sequence_id` | integer | Auto-generated unique sequence |
| `sort_order` | decimal | Auto-generated order |
| `completed_at` | timestamp/null | Completion time |
| `archived_at` | timestamp/null | Archive time |
| `is_draft` | boolean | Draft flag |
| `estimate_point` | integer/null | Points (0-7) |
| `state` | uuid | State ID |
| `assignees` | [uuid] | Assigned user IDs |
| `labels` | [uuid] | Label IDs |
| `type` | uuid | Work item type ID |
| `parent` | uuid/null | Parent work item |
| `module` | uuid/null | Module association |
| `project` | uuid | Project ID |
| `workspace` | uuid | Workspace ID |
| `created_by`, `updated_by` | uuid | User references |
| `created_at`, `updated_at` | timestamp | Timestamps |

**Expandable fields:** `type`, `module`, `labels`, `assignees`, `state`, `project`

### List Work Items - Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `cursor` | string | Pagination cursor |
| `expand` | string | Related fields to expand |
| `external_id` | string | Filter by external ID |
| `external_source` | string | Filter by external source |
| `fields` | string | Fields to include |
| `order_by` | string | Sort field |
| `per_page` | integer | Results per page (default 20, max 100) |

### Access Control Note
Delete: "Only admins or the item creator can perform this action."

---

## 3. States

**Scope (read):** `projects.states:read` | **Scope (write):** `projects.states:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/states/` | Create state |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/states/` | List states |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/states/{state_id}/` | Get state |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/states/{state_id}/` | Update state |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/states/{state_id}/` | Delete state |

### Create State - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | State name |
| `color` | string | **Yes** | Hex color (e.g., "#ff0000") |
| `description` | string | No | State description |
| `sequence` | number | No | Display order |
| `group` | string | No | `backlog`, `unstarted`, `started`, `completed`, `cancelled`, `triage` |
| `is_triage` | boolean | No | Marks as triage state |
| `default` | boolean | No | Sets as default state |
| `external_source` | string | No | External source |
| `external_id` | string | No | External ID |

### State Response Object

```json
{
  "id": "uuid",
  "name": "In Progress",
  "color": "#f39c12",
  "group": "started",
  "sequence": 2,
  "default": false,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### State Groups
- `backlog` - Not yet prioritized
- `unstarted` - Ready but not started
- `started` - In progress
- `completed` - Done
- `cancelled` - Cancelled
- `triage` - Needs review

### Delete Note
"Default states and states with existing work items cannot be deleted."

---

## 4. Labels

**Scope (read):** `projects.labels:read` | **Scope (write):** `projects.labels:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/labels/` | Create label |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/labels/` | List labels |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/labels/{label_id}/` | Get label |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/labels/{label_id}/` | Update label |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/labels/{label_id}/` | Delete label |

### Create Label - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Label name |
| `color` | string | No | Hex color (e.g., "#ff0000") |
| `description` | string | No | Label description |
| `parent` | string (UUID) | No | Parent label ID (hierarchical) |
| `sort_order` | number | No | Display order |
| `external_source` | string | No | External source |
| `external_id` | string | No | External ID |

### Label Response Object

```json
{
  "id": "uuid",
  "name": "Bug",
  "color": "#ff0000",
  "description": "Bug reports",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Full Label Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `name` | string | Label name |
| `description` | string | Description |
| `color` | string | Hex color code |
| `sort_order` | float | Display order |
| `parent` | uuid/null | Parent label (hierarchical) |
| `project` | uuid | Project ID |
| `workspace` | uuid | Workspace ID |
| `created_at`, `updated_at` | timestamp | Timestamps |
| `created_by`, `updated_by` | uuid | User references |

### Delete Note
Permanent removal, cannot be undone.

---

## 5. Cycles

**Scope (read):** `projects.cycles:read` | **Scope (write):** `projects.cycles:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/` | Create cycle |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/` | List cycles |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/` | Get cycle |
| PUT    | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/` | Update cycle |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/` | Delete cycle |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/cycle-issues/` | Add work items to cycle |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/cycle-issues/` | List cycle work items |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/cycle-issues/{issue_id}/` | Remove work item from cycle |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/transfer-issues/` | Transfer work items |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/archive/` | Archive cycle |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/cycles/{cycle_id}/unarchive/` | Unarchive cycle |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/archived-cycles/` | List archived cycles |

### Create Cycle - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Cycle name |
| `description` | string | No | Cycle description |
| `start_date` | string (ISO 8601) | No | Start date |
| `end_date` | string (ISO 8601) | No | End date |
| `owned_by` | string (UUID) | No | Owner (defaults to current user) |
| `timezone` | string | No | IANA timezone |
| `external_source` | string | No | External source |
| `external_id` | string | No | External ID |

### Cycle Response Object

```json
{
  "id": "uuid",
  "name": "Sprint 1",
  "description": "First sprint",
  "start_date": "2024-01-01T00:00:00Z",
  "end_date": "2024-01-14T00:00:00Z",
  "status": "current",
  "total_issues": 15,
  "completed_issues": 8,
  "cancelled_issues": 1,
  "started_issues": 3,
  "unstarted_issues": 2,
  "backlog_issues": 1,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Full Cycle Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `name` | string | Cycle name (required) |
| `description` | string | Description |
| `start_date` | date | Start date |
| `end_date` | date | End date |
| `status` | string | current/upcoming/completed/draft |
| `view_props` | object | Display settings |
| `sort_order` | float | Display position |
| `owned_by` | uuid | Owner user ID |
| `archived_at` | timestamp | Archive time |
| `timezone` | string | Timezone |
| `version` | number | Version number |
| `project` | uuid | Project ID |
| `workspace` | uuid | Workspace ID |
| `created_at`, `updated_at` | timestamp | Timestamps |
| `created_by`, `updated_by` | uuid | User references |
| `total_issues`, `completed_issues`, `cancelled_issues`, `started_issues`, `unstarted_issues`, `backlog_issues` | integer | Issue stats |

### List Cycles - Special Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `cycle_view` | string | Filter: `current`, `upcoming`, `completed`, `draft`, `all` |

---

## 6. Modules

**Scope (read):** `projects.modules:read` | **Scope (write):** `projects.modules:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/` | Create module |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/` | List modules |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/` | Get module |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/` | Update module |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/` | Delete module |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/module-issues/` | Add work items |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/module-issues/` | List module work items |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/module-issues/{issue_id}/` | Remove work item |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/archive/` | Archive module |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/modules/{module_id}/unarchive/` | Unarchive module |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/archived-modules/` | List archived modules |

### Create Module - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Module name |
| `description` | string | No | Module description |
| `start_date` | string | No | Start date |
| `target_date` | string | No | Target completion date |
| `status` | string | No | `backlog`, `planned`, `in-progress`, `paused`, `completed`, `cancelled` |
| `lead` | string (UUID) | No | Module lead user ID |
| `members` | array[UUID] | No | Member user IDs |
| `external_source` | string | No | External source |
| `external_id` | string | No | External ID |

### Module Response Object

```json
{
  "id": "uuid",
  "name": "Authentication Module",
  "description": "User auth features",
  "start_date": "2024-01-01",
  "target_date": "2024-03-01",
  "status": "in-progress",
  "total_issues": 20,
  "completed_issues": 12,
  "cancelled_issues": 1,
  "started_issues": 4,
  "unstarted_issues": 2,
  "backlog_issues": 1,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Full Module Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `name` | string | Module name (required) |
| `description` | string | Description |
| `description_html` | string | HTML description |
| `description_text` | string | Plain text description |
| `start_date` | date | Start date |
| `target_date` | date | Target date |
| `status` | enum | backlog/planned/in-progress/paused/completed/cancelled |
| `lead` | uuid | Module lead |
| `members` | string[] | Member IDs |
| `view_props` | object | Display settings |
| `sort_order` | float | Display position |
| `logo_props` | object | Logo configuration |
| `archived_at` | timestamp | Archive time |
| `project` | uuid | Project ID |
| `workspace` | uuid | Workspace ID |
| `created_at`, `updated_at` | timestamp | Timestamps |
| `created_by`, `updated_by` | uuid | User references |
| `total_issues`, `completed_issues`, `cancelled_issues`, `started_issues`, `unstarted_issues`, `backlog_issues` | integer | Issue stats |

---

## 7. Comments

**Scope (read):** `projects.work_items.comments:read` | **Scope (write):** `projects.work_items.comments:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/comments/` | Add comment |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/comments/` | List comments |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/comments/{comment_id}/` | Get comment |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/comments/{comment_id}/` | Update comment |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/comments/{comment_id}/` | Delete comment |

### Add Comment - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `comment_html` | string | No* | Comment in HTML format |
| `comment_json` | object | No* | Comment in JSON format |
| `access` | string | No | `INTERNAL` or `EXTERNAL` |
| `parent` | string (UUID) | No | Parent comment (for threading) |
| `external_source` | string | No | External source |
| `external_id` | string | No | External ID |

*At least one of `comment_html` or `comment_json` should be provided.

### Comment Response Object

```json
{
  "id": "uuid",
  "comment_html": "<p>This looks good!</p>",
  "comment_json": {},
  "actor": {
    "id": "uuid",
    "name": "John Doe",
    "avatar": "url"
  },
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Full Comment Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `comment_html` | string | HTML content |
| `comment_stripped` | string | Plain text |
| `comment_json` | object | JSON representation |
| `attachments` | string[] | Attachment URLs |
| `access` | string | INTERNAL or EXTERNAL |
| `edited_at` | timestamp/null | Last edit time |
| `actor` | uuid | Commenting user ID |
| `issue` | uuid | Work item ID |
| `project` | uuid | Project ID |
| `workspace` | uuid | Workspace ID |
| `is_member` | boolean | Project membership status |
| `external_source` | string | External source |
| `external_id` | string | External ID |
| `created_at`, `updated_at` | timestamp | Timestamps |
| `created_by`, `updated_by` | uuid | User references |
| `deleted_at` | timestamp/null | Soft delete time |

---

## 8. Pages

Pages come in two scopes: **Workspace Wiki Pages** and **Project Pages**.

### Workspace Wiki Pages

**Scope (read):** `wiki.pages:read` | **Scope (write):** `wiki.pages:write`

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{workspace_slug}/pages/` | Create wiki page |
| GET    | `/api/v1/workspaces/{workspace_slug}/pages/` | List workspace pages |
| GET    | `/api/v1/workspaces/{workspace_slug}/pages/{page_id}/` | Get workspace page |

### Project Pages

**Scope (read):** `projects.pages:read` | **Scope (write):** `projects.pages:write`

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/pages/` | Create project page |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/pages/` | List project pages |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/pages/{page_id}/` | Get project page |

### Create Page - Request Body (same for both types)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Page name |
| `description_html` | string | **Yes** | HTML content |
| `access` | integer | No | 0=Public, 1=Private |
| `color` | string | No | Page color |
| `is_locked` | boolean | No | Lock status |
| `archived_at` | string | No | Archive timestamp |
| `view_props` | object | No | View properties |
| `logo_props` | object | No | Logo properties |
| `external_id` | string | No | External ID |
| `external_source` | string | No | External source |

### Page Response Object

```json
{
  "id": "uuid",
  "name": "Meeting Notes",
  "description_html": "<p>Content here</p>",
  "access": 0,
  "color": "#ffffff",
  "is_locked": false,
  "archived_at": null,
  "owned_by": "uuid",
  "workspace": "uuid",
  "created_by": "uuid",
  "updated_by": "uuid",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### List Workspace Pages - Special Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `type` | string | Filter: `all`, `public`, `private`, `shared`, `archived` (default: `all`) |
| `search` | string | Case-insensitive title search |
| `per_page` | integer | Results per page (default 20, max 100) |
| `cursor` | string | Pagination cursor |

---

## 9. Members

### Workspace Members

**Scope:** `workspaces.members:read` / `workspaces.members:write`

| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/v1/workspaces/{workspace_slug}/members/` | List workspace members |
| POST   | `/api/v1/workspaces/{workspace_slug}/members/remove/` | Remove workspace member |

### Project Members

**Scope:** `projects.members:read` / `projects.members:write`

| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/project-members/` | List project members |
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/project-members/` | Add project member |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/project-members/{member_id}/` | Get project member |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/project-members/{member_id}/` | Update project member |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/project-members/{member_id}/` | Remove project member |

### Create Project Member - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `member` | string (UUID) | **Yes** | User ID to add |
| `role` | integer | No | 20=Admin, 15=Member, 5=Guest |

### Workspace Member Response Object

```json
[
  {
    "id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "display_name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://example.com/avatar.png",
    "role": 20
  }
]
```

**Note:** Workspace members response returns an **array** directly (not paginated envelope).

### Project Member Response Object

```json
[
  {
    "id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "display_name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://example.com/avatar.png"
  }
]
```

### Role Values
- `20` = Admin
- `15` = Member
- `5` = Guest

### Current User

| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/v1/users/me/` | Get authenticated user |

**Scope:** `profile:read`

```json
{
  "id": "uuid",
  "first_name": "Jane",
  "last_name": "Smith",
  "email": "jane@example.com",
  "avatar": "url",
  "avatar_url": "url",
  "display_name": "Jane Smith"
}
```

---

## 10. Customers

**Scope (read):** `customers:read` | **Scope (write):** `customers:write`

### Core Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{workspace_slug}/customers/` | Add customer |
| GET    | `/api/v1/workspaces/{workspace_slug}/customers/` | List customers |
| GET    | `/api/v1/workspaces/{workspace_slug}/customers/{customer_id}/` | Get customer |
| PATCH  | `/api/v1/workspaces/{workspace_slug}/customers/{customer_id}/` | Update customer |
| DELETE | `/api/v1/workspaces/{workspace_slug}/customers/{customer_id}/` | Delete customer |

### Work Item Linking

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/customers/{customer_id}/work-items/` | Link work items |
| GET    | `/api/v1/workspaces/{slug}/customers/{customer_id}/work-items/` | List customer work items |
| DELETE | `/api/v1/workspaces/{slug}/customers/{customer_id}/work-items/{item_id}/` | Unlink work item |

### Customer Properties

**Scope:** `customers.properties:read` / `customers.properties:write`

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/customer-properties/` | Add property |
| GET    | `/api/v1/workspaces/{slug}/customer-properties/` | List properties |
| GET    | `/api/v1/workspaces/{slug}/customer-properties/{property_id}/` | Get property |
| PATCH  | `/api/v1/workspaces/{slug}/customer-properties/{property_id}/` | Update property |
| DELETE | `/api/v1/workspaces/{slug}/customer-properties/{property_id}/` | Delete property |

### Customer Requests

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/customers/{customer_id}/requests/` | Add request |
| GET    | `/api/v1/workspaces/{slug}/customers/{customer_id}/requests/` | List requests |
| GET    | `/api/v1/workspaces/{slug}/customers/{customer_id}/requests/{request_id}/` | Get request |
| PATCH  | `/api/v1/workspaces/{slug}/customers/{customer_id}/requests/{request_id}/` | Update request |
| DELETE | `/api/v1/workspaces/{slug}/customers/{customer_id}/requests/{request_id}/` | Delete request |

### Create Customer - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Customer name |
| `description` | object | No | Description object |
| `description_html` | string | No | HTML description |
| `description_stripped` | string | No | Plain text description |
| `email` | string | No | Email address |
| `website_url` | string | No | Website URL |
| `logo_props` | object | No | Logo properties |
| `domain` | string | No | Customer domain |
| `employees` | integer | No | Employee count |
| `stage` | string | No | Business stage |
| `contract_status` | string | No | Contract status |
| `revenue` | string | No | Revenue info |
| `archived_at` | string | No | Archive timestamp |
| `logo_asset` | string (UUID) | No | Logo asset ID |

### Customer Response Object

```json
{
  "id": "uuid",
  "name": "Acme Corp",
  "email": "contact@acme.com",
  "description": {},
  "description_html": "<p>...</p>",
  "description_stripped": "...",
  "logo_url": "https://...",
  "customer_request_count": 5,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z",
  "deleted_at": null
}
```

### Customer Property Types
`TEXT`, `DATETIME`, `DECIMAL`, `BOOLEAN`, `OPTION`, `RELATION`, `URL`, `EMAIL`, `FILE`

### Customer Property Relation Types
`ISSUE`, `USER`

---

## 11. Estimates

**Scope (read):** `projects.estimates:read` | **Scope (write):** `projects.estimates:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/` | Create estimate |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/{estimate_id}/` | Get estimate |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/{estimate_id}/` | Update estimate |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/{estimate_id}/` | Delete estimate |

### Estimate Points

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/{estimate_id}/estimate-points/` | Create points |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/{estimate_id}/estimate-points/` | List points |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/{estimate_id}/estimate-points/{point_id}/` | Update point |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/estimates/{estimate_id}/estimate-points/{point_id}/` | Delete point |

### Create Estimate - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Estimate name |
| `description` | string | No | Description |
| `type` | string | No | `categories`, `points`, or `time` |
| `last_used` | boolean | No | Most recently used flag |
| `external_id` | string | No | External ID |
| `external_source` | string | No | External source |

### Estimate Response Object

```json
{
  "id": "uuid",
  "name": "Story Points",
  "description": "Fibonacci scale",
  "type": "points",
  "last_used": true,
  "external_id": null,
  "external_source": null,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z",
  "created_by": "uuid",
  "updated_by": "uuid",
  "project": "uuid",
  "workspace": "uuid"
}
```

### Estimate Point Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `estimate` | uuid | Parent estimate ID |
| `key` | integer | Numeric ordering value |
| `value` | string | Display text (max 20 chars) |
| `description` | string | Point explanation |
| `external_id` | string/null | External reference |
| `external_source` | string/null | External system |
| `project` | uuid | Project ID |
| `workspace` | uuid | Workspace ID |
| `created_at`, `updated_at` | timestamp | Timestamps |

### Estimate Types
- `categories` - Category-based estimation
- `points` - Point-based (e.g., Fibonacci)
- `time` - Time-based estimation

---

## 12. Intake Issues

**Scope (read):** `projects.intakes:read` | **Scope (write):** `projects.intakes:write`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/v1/workspaces/{slug}/projects/{project_id}/intake-issues/` | Add intake issue |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/intake-issues/` | List intake issues |
| GET    | `/api/v1/workspaces/{slug}/projects/{project_id}/intake-issues/{id}/` | Get intake issue |
| PATCH  | `/api/v1/workspaces/{slug}/projects/{project_id}/intake-issues/{id}/` | Update intake issue |
| DELETE | `/api/v1/workspaces/{slug}/projects/{project_id}/intake-issues/{id}/` | Delete intake issue |

### Prerequisites
Intake must be enabled on the project: `PATCH /projects/{id}/ {"intake_view": true}`

### Add Intake Issue - Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `issue` | object | **Yes** | Issue data wrapper |
| `issue.name` | string | **Yes** | Work item title |
| `issue.description` | string | No | Work item description |
| `issue.priority` | string | No | Priority level |

### Intake Issue Response Object

```json
{
  "id": "uuid",
  "status": -2,
  "source": "in_app",
  "issue": {
    "id": "uuid",
    "name": "Bug report",
    "description": "Description here",
    "priority": "medium",
    "sequence_id": 42
  },
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Intake Issue Status Codes

| Value | Meaning |
|-------|---------|
| `-2` | Pending |
| `-1` | Rejected |
| `0` | Snoozed |
| `1` | Accepted |
| `2` | Duplicate |

### Full Intake Issue Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Unique identifier |
| `status` | integer | Status code (-2 to 2) |
| `snoozed_till` | timestamp | Snooze expiration |
| `source` | string | Intake source type |
| `inbox` | uuid | Intake ID |
| `issue` | uuid | Work item ID |
| `duplicate_to` | uuid | Referenced duplicate work item |
| `pending_issue_count` | integer | Pending items count |
| `name` | string | Issue title |
| `description` | string | Issue details |
| `project` | uuid | Project ID |
| `workspace` | uuid | Workspace ID |
| `created_at`, `updated_at` | timestamp | Timestamps |
| `created_by`, `updated_by` | uuid | User references |

---

## Additional API Sections (discovered in navigation)

These endpoint categories were identified in the API navigation but were not in the original research scope. Listed here for future reference:

### Work Item Types & Custom Properties
- Types: CRUD at `/api/v1/workspaces/{slug}/projects/{project_id}/issue-types/`
- Properties: CRUD at `/api/v1/workspaces/{slug}/projects/{project_id}/issue-properties/`

### Work Item Links
- CRUD at `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{id}/links/`

### Work Item Activity
- GET `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{id}/activities/`

### Milestones
- CRUD at `/api/v1/workspaces/{slug}/projects/{project_id}/milestones/`

### Epics
- CRUD at `/api/v1/workspaces/{slug}/projects/{project_id}/epics/`

### Initiatives
- CRUD at `/api/v1/workspaces/{slug}/initiatives/`

### Teamspaces
- CRUD at `/api/v1/workspaces/{slug}/teamspaces/`

### Stickies
- CRUD at `/api/v1/workspaces/{slug}/stickies/`

### Time Tracking (Worklogs)
- CRUD at `/api/v1/workspaces/{slug}/projects/{project_id}/work-items/{id}/worklogs/`

### Workspace Invitations
- CRUD at `/api/v1/workspaces/{slug}/invitations/`

### Workspace Features
- GET/PATCH at `/api/v1/workspaces/{slug}/features/`

### Assets
- Upload/manage at `/api/v1/workspaces/{slug}/assets/` and `/api/v1/users/me/assets/`

---

## Quick Reference: Path Parameter Glossary

| Parameter | Description |
|-----------|-------------|
| `{workspace_slug}` | Workspace URL slug (e.g., "my-team") |
| `{project_id}` | Project UUID |
| `{resource_id}` / `{id}` | Resource UUID (generic) |
| `{state_id}` | State UUID |
| `{label_id}` | Label UUID |
| `{cycle_id}` | Cycle UUID |
| `{module_id}` | Module UUID |
| `{work_item_id}` | Work item UUID |
| `{comment_id}` | Comment UUID |
| `{page_id}` | Page UUID |
| `{customer_id}` | Customer UUID |
| `{estimate_id}` | Estimate UUID |
| `{member_id}` | Member UUID |
| `{property_id}` | Property UUID |
| `{point_id}` | Estimate point UUID |

---

## Quick Reference: OAuth Scopes Summary

| Scope | Description |
|-------|-------------|
| `profile:read` | Read user profile |
| `projects:read` / `projects:write` | Project CRUD |
| `projects.work_items:read` / `projects.work_items:write` | Work items |
| `projects.states:read` / `projects.states:write` | States |
| `projects.labels:read` / `projects.labels:write` | Labels |
| `projects.cycles:read` / `projects.cycles:write` | Cycles |
| `projects.modules:read` / `projects.modules:write` | Modules |
| `projects.work_items.comments:read` / `projects.work_items.comments:write` | Comments |
| `projects.pages:read` / `projects.pages:write` | Project pages |
| `wiki.pages:read` / `wiki.pages:write` | Workspace wiki pages |
| `workspaces.members:read` / `workspaces.members:write` | Workspace members |
| `projects.members:read` / `projects.members:write` | Project members |
| `customers:read` / `customers:write` | Customers |
| `customers.properties:read` / `customers.properties:write` | Customer properties |
| `projects.estimates:read` / `projects.estimates:write` | Estimates |
| `projects.intakes:read` / `projects.intakes:write` | Intake issues |
