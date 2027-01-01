import { describe, expect, it } from "vitest";
import { safePath } from "../src/config";

describe("safePath", () => {
  it.each(["/", "/dashboard", "/orders?a=1&b=2#top", "/a//b"])("keeps %j", (path) => {
    expect(safePath(path, "/home")).toBe(path);
  });

  it.each([
    null,
    undefined,
    "",
    "dashboard",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    "/\r\\evil.com",
    "\t//evil.com",
    "/.//evil.com",
    "/x/..//evil.com",
    "//",
  ])("rejects %j", (path) => {
    expect(safePath(path, "/home")).toBe("/home");
  });
});
