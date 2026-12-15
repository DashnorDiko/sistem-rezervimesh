import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  callMethod,
  ERPNextConfigError,
  ERPNextError,
  getList,
  parseFrappeError,
} from "./erpnext";

const ENV = {
  ERPNEXT_URL: "https://erp.example.test/",
  ERPNEXT_API_KEY: "test-key",
  ERPNEXT_API_SECRET: "test-secret",
};

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(async () =>
    new Response(typeof body === "string" ? body : JSON.stringify(body), { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  for (const [key, value] of Object.entries(ENV)) vi.stubEnv(key, value);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("configuration", () => {
  it("names the missing variables without leaking values", async () => {
    vi.stubEnv("ERPNEXT_API_SECRET", "");
    const error = await callMethod("ping").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ERPNextConfigError);
    expect((error as Error).message).toContain("ERPNEXT_API_SECRET");
    expect((error as Error).message).not.toContain("test-key");
  });
});

describe("requests", () => {
  it("sends the token header, no-store, and returns message", async () => {
    const fetchMock = mockFetch(200, { message: "api@example.test" });
    const user = await callMethod<string>("frappe.auth.get_logged_user", {}, {
      httpMethod: "GET",
    });

    expect(user).toBe("api@example.test");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://erp.example.test/api/method/frappe.auth.get_logged_user");
    expect(init.method).toBe("GET");
    expect(init.cache).toBe("no-store");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "token test-key:test-secret",
    );
  });

  it("encodes getList options as Frappe query params", async () => {
    const fetchMock = mockFetch(200, { data: [{ name: "C-1" }] });
    const rows = await getList("Customer", {
      fields: ["name", "customer_name"],
      filters: { disabled: 0 },
      orderBy: "modified desc",
    });

    expect(rows).toEqual([{ name: "C-1" }]);
    const url = new URL((fetchMock.mock.calls[0] as unknown as [string])[0]);
    expect(url.pathname).toBe("/api/resource/Customer");
    expect(url.searchParams.get("fields")).toBe('["name","customer_name"]');
    expect(url.searchParams.get("filters")).toBe('{"disabled":0}');
    expect(url.searchParams.get("limit_page_length")).toBe("20");
    expect(url.searchParams.get("order_by")).toBe("modified desc");
  });

  it("turns a Frappe error response into ERPNextError", async () => {
    mockFetch(404, {
      exc_type: "DoesNotExistError",
      _server_messages: JSON.stringify([JSON.stringify({ message: "Customer X not found" })]),
      exc: '["Traceback (most recent call last): secret stuff"]',
    });
    const error = await getList("Customer").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ERPNextError);
    expect(error).toMatchObject({
      status: 404,
      excType: "DoesNotExistError",
      message: "Customer X not found",
    });
    expect((error as Error).message).not.toContain("Traceback");
  });

  it("handles non-JSON error pages", async () => {
    mockFetch(502, "<html>Bad Gateway</html>");
    const error = await callMethod("ping").catch((e: unknown) => e);
    expect(error).toMatchObject({ status: 502, message: "ERPNext ktheu HTTP 502." });
  });

  it("maps network failures to 502 without leaking the URL or key", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new TypeError("fetch failed");
    }));
    const error = await callMethod("ping").catch((e: unknown) => e);
    expect(error).toMatchObject({ status: 502 });
    expect((error as Error).message).not.toMatch(/example\.test|test-key/);
  });
});

describe("parseFrappeError", () => {
  it("joins several server messages and strips HTML", () => {
    const error = parseFrappeError(417, {
      exc_type: "ValidationError",
      _server_messages: JSON.stringify([
        JSON.stringify({ message: "<b>Fusha</b> mungon" }),
        JSON.stringify({ message: "Provo përsëri" }),
      ]),
    });
    expect(error.messages).toEqual(["Fusha mungon", "Provo përsëri"]);
    expect(error.message).toBe("Fusha mungon Provo përsëri");
  });

  it("falls back to exception, then message, then status", () => {
    expect(
      parseFrappeError(403, {
        exception: "frappe.exceptions.PermissionError: Not permitted",
      }).message,
    ).toBe("Not permitted");
    expect(parseFrappeError(500, { message: "Diçka" }).message).toBe("Diçka");
    expect(parseFrappeError(401, { exc_type: "AuthenticationError" }).message).toBe(
      "ERPNext ktheu gabim AuthenticationError (HTTP 401).",
    );
  });
});
