import "server-only";

/**
 * Server-only client for the ERPNext (Frappe) REST API.
 *
 * The API key and secret are read from the environment on the server and are
 * only ever placed in the Authorization header. They must never be exposed to
 * the browser: do not import this module from a Client Component, and never
 * create NEXT_PUBLIC_ variables for them.
 */

const REQUIRED_ENV = ["ERPNEXT_URL", "ERPNEXT_API_KEY", "ERPNEXT_API_SECRET"] as const;
const DEFAULT_TIMEOUT_MS = 10_000;

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

/** The ERPNext connection is not configured (missing or invalid env variables). */
export class ERPNextConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ERPNextConfigError";
  }
}

/**
 * Any failure while talking to ERPNext: a Frappe error response, a non-JSON
 * response, a network failure or a timeout. Never contains request headers.
 */
export class ERPNextError extends Error {
  /** HTTP status from ERPNext; 502 for network errors, 504 for timeouts. */
  readonly status: number;
  /** Frappe exception type, e.g. "DoesNotExistError", "PermissionError". */
  readonly excType: string | undefined;
  /** User-facing messages from Frappe (_server_messages), stripped of HTML. */
  readonly messages: string[];

  constructor(
    message: string,
    options: { status: number; excType?: string; messages?: string[] },
  ) {
    super(message);
    this.name = "ERPNextError";
    this.status = options.status;
    this.excType = options.excType;
    this.messages = options.messages ?? [];
  }
}

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

type ERPNextConfig = { url: string; apiKey: string; apiSecret: string };

/**
 * Reads and validates the env variables. Throws ERPNextConfigError naming the
 * missing variables (never their values). Called at server start from
 * instrumentation.ts and again on every request.
 */
export function getERPNextConfig(): ERPNextConfig {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    throw new ERPNextConfigError(
      `Mungojnë variablat e mjedisit: ${missing.join(", ")}. ` +
        "Krijoni web/.env.local nga web/.env.example dhe plotësoni vlerat.",
    );
  }

  const rawUrl = process.env.ERPNEXT_URL!.trim();
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new ERPNextConfigError(
      "ERPNEXT_URL nuk është URL e vlefshme (p.sh. https://erp.shembull.al).",
    );
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new ERPNextConfigError("ERPNEXT_URL duhet të fillojë me http:// ose https://.");
  }

  return {
    url: url.origin + url.pathname.replace(/\/+$/, ""),
    apiKey: process.env.ERPNEXT_API_KEY!.trim(),
    apiSecret: process.env.ERPNEXT_API_SECRET!.trim(),
  };
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Fields every Frappe document has. Extend this for each DocType. */
export type FrappeDoc = {
  name: string;
  doctype?: string;
  owner?: string;
  creation?: string;
  modified?: string;
  docstatus?: 0 | 1 | 2;
};

export type FilterOperator =
  | "="
  | "!="
  | ">"
  | "<"
  | ">="
  | "<="
  | "like"
  | "not like"
  | "in"
  | "not in"
  | "is"
  | "between";

export type FilterValue = string | number | boolean | null | Array<string | number>;

/**
 * Both Frappe filter forms:
 *   { status: "Active", visits: [">=", 5] }
 *   [["status", "=", "Active"], ["visits", ">=", 5]]
 */
export type Filters =
  | Record<string, FilterValue | [FilterOperator, FilterValue]>
  | Array<[field: string, operator: FilterOperator, value: FilterValue]>;

export type GetListOptions<T> = {
  /** Fields to return. Defaults to ["name"] on the Frappe side. Use ["*"] for all. */
  fields?: Array<Extract<keyof T, string> | "*" | (string & {})>;
  filters?: Filters;
  /** Page size. Defaults to 20. Use 0 to return every row. */
  limit?: number;
  /** Offset for paging. */
  start?: number;
  /** e.g. "modified desc" */
  orderBy?: string;
};

export type CallMethodOptions = { httpMethod?: "GET" | "POST" };

type Query = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Public helpers
// ---------------------------------------------------------------------------

export async function getDoc<T extends object = FrappeDoc>(
  doctype: string,
  name: string,
): Promise<T> {
  const body = await request<{ data: T }>("GET", resourcePath(doctype, name));
  return body.data;
}

export async function getList<T extends object = FrappeDoc>(
  doctype: string,
  options: GetListOptions<T> = {},
): Promise<T[]> {
  const { fields, filters, limit = 20, start, orderBy } = options;
  const body = await request<{ data: T[] }>("GET", resourcePath(doctype), {
    query: {
      fields,
      filters,
      limit_page_length: limit,
      limit_start: start,
      order_by: orderBy,
    },
  });
  return body.data;
}

export async function createDoc<T extends object = FrappeDoc>(
  doctype: string,
  data: Partial<T>,
): Promise<T> {
  const body = await request<{ data: T }>("POST", resourcePath(doctype), { body: data });
  return body.data;
}

export async function updateDoc<T extends object = FrappeDoc>(
  doctype: string,
  name: string,
  data: Partial<T>,
): Promise<T> {
  const body = await request<{ data: T }>("PUT", resourcePath(doctype, name), {
    body: data,
  });
  return body.data;
}

/** Calls a whitelisted Python method, e.g. "frappe.auth.get_logged_user". */
export async function callMethod<T = unknown>(
  method: string,
  args: Query = {},
  { httpMethod = "POST" }: CallMethodOptions = {},
): Promise<T> {
  const path = `/api/method/${encodeURIComponent(method)}`;
  const body = await request<{ message: T }>(
    httpMethod,
    path,
    httpMethod === "GET" ? { query: args } : { body: args },
  );
  return body.message;
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

function resourcePath(doctype: string, name?: string): string {
  const base = `/api/resource/${encodeURIComponent(doctype)}`;
  return name === undefined ? base : `${base}/${encodeURIComponent(name)}`;
}

function buildQuery(query: Query | undefined): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue;
    params.set(key, typeof value === "string" ? value : JSON.stringify(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

async function request<T>(
  method: "GET" | "POST" | "PUT",
  path: string,
  { query, body }: { query?: Query; body?: unknown } = {},
): Promise<T> {
  const { url, apiKey, apiSecret } = getERPNextConfig();

  let response: Response;
  try {
    response = await fetch(`${url}${path}${buildQuery(query)}`, {
      method,
      headers: {
        Authorization: `token ${apiKey}:${apiSecret}`,
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new ERPNextError(
        `ERPNext nuk u përgjigj brenda ${DEFAULT_TIMEOUT_MS / 1000} sekondave.`,
        { status: 504 },
      );
    }
    throw new ERPNextError("Nuk u arrit lidhja me ERPNext.", { status: 502 });
  }

  const payload = await readJson(response);

  if (!response.ok) {
    throw parseFrappeError(response.status, payload);
  }
  if (payload === undefined) {
    throw new ERPNextError("ERPNext ktheu një përgjigje që nuk është JSON.", {
      status: response.status,
    });
  }
  return payload as T;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Turns a Frappe error body into one ERPNextError. Frappe errors look like:
 *   {
 *     "exc_type": "DoesNotExistError",
 *     "exception": "frappe.exceptions.DoesNotExistError: Customer X not found",
 *     "_server_messages": "[\"{\\\"message\\\": \\\"Customer X not found\\\"}\"]",
 *     "exc": "[\"Traceback ...\"]"   // never exposed
 *   }
 */
export function parseFrappeError(status: number, payload: unknown): ERPNextError {
  const body = isRecord(payload) ? payload : {};
  const excType = typeof body.exc_type === "string" ? body.exc_type : undefined;
  const messages = parseServerMessages(body._server_messages);

  let message = messages.join(" ");
  if (!message && typeof body.exception === "string") {
    // "frappe.exceptions.ValidationError: Text" -> "Text"
    message = stripHtml(body.exception.replace(/^[\w.]+:\s*/, ""));
  }
  if (!message && typeof body.message === "string") {
    message = stripHtml(body.message);
  }
  if (!message) {
    message = excType
      ? `ERPNext ktheu gabim ${excType} (HTTP ${status}).`
      : `ERPNext ktheu HTTP ${status}.`;
  }

  return new ERPNextError(message, { status, excType, messages });
}

function parseServerMessages(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  let items: unknown;
  try {
    items = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (typeof item !== "string") return "";
      try {
        const parsed: unknown = JSON.parse(item);
        if (isRecord(parsed) && typeof parsed.message === "string") return parsed.message;
        return typeof parsed === "string" ? parsed : "";
      } catch {
        return item;
      }
    })
    .map(stripHtml)
    .filter(Boolean);
}

function stripHtml(text: string): string {
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
