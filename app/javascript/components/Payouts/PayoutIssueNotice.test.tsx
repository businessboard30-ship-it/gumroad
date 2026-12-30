// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PayoutIssue } from "$app/components/Payouts";
import { PayoutIssueNotice } from "$app/components/Payouts/PayoutIssueNotice";

vi.stubGlobal("Routes", { settings_payments_path: () => "/settings/payments" });
afterEach(cleanup);

const issue: PayoutIssue = {
  state: "returned",
  created_on: "December 1st, 2026",
  category: "bank_details",
  payout_details_updated: false,
};

const show = (overrides: Partial<PayoutIssue> = {}, canOpenSettings = true, paused = false) =>
  render(<PayoutIssueNotice issue={{ ...issue, ...overrides }} canOpenSettings={canOpenSettings} paused={paused} />);

describe("PayoutIssueNotice", () => {
  it("links to payout settings for a bank problem", () => {
    show();
    expect(screen.getByRole("status").textContent).toContain("was returned");
    expect(screen.getByText("Check your payout settings").getAttribute("href")).toBe("/settings/payments");
  });

  it("asks for an admin when settings are not accessible", () => {
    show({}, false);
    expect(screen.queryByText("Check your payout settings")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Ask an account admin");
  });

  it("does not ask for changes after the account was replaced", () => {
    show({ payout_details_updated: true });
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("asks for no action on a temporary failure and mentions a pause", () => {
    show({ state: "failed", category: "temporary" }, true, true);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("currently paused");
  });

  it("sends unknown reasons to support without inventing one", () => {
    show({ category: "unknown" });
    expect(screen.getByRole("status").textContent).toContain("don’t have a specific reason");
    expect(screen.getByText("Contact Gumroad support").getAttribute("href")).toBe("mailto:support@gumroad.com");
  });
});
