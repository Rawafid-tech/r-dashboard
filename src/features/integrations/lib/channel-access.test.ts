import { describe, expect, it } from "vitest";
import { KEY_PERMISSIONS, resolveChannelAccess } from "@/features/integrations/lib/channel-access";

describe("resolveChannelAccess", () => {
  it("lets the owner do everything without holding any permission", () => {
    expect(resolveChannelAccess(new Set(), true)).toEqual({
      canRead: true,
      canManage: true,
      canIssueKeys: true,
    });
  });

  it("gives read only with integration:read", () => {
    expect(resolveChannelAccess(new Set(["integration:read"]), false)).toEqual({
      canRead: true,
      canManage: false,
      canIssueKeys: false,
    });
  });

  it("lets integration:manage manage, but not issue keys without the key's permissions", () => {
    expect(resolveChannelAccess(new Set(["integration:manage"]), false)).toEqual({
      canRead: true,
      canManage: true,
      canIssueKeys: false,
    });
  });

  it("issues keys with integration:manage and every key permission", () => {
    const permissions = new Set<string>(["integration:manage", ...KEY_PERMISSIONS]);
    expect(resolveChannelAccess(permissions, false).canIssueKeys).toBe(true);

    permissions.delete("wallet:read");
    expect(resolveChannelAccess(permissions, false).canIssueKeys).toBe(false);
  });

  it("gives nothing without integration permissions", () => {
    expect(resolveChannelAccess(new Set(["order:read"]), false)).toEqual({
      canRead: false,
      canManage: false,
      canIssueKeys: false,
    });
  });
});
