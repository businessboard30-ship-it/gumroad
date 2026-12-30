import * as React from "react";

import type { PayoutIssue } from "$app/components/Payouts";
import { Alert } from "$app/components/ui/Alert";

const explanations: Record<PayoutIssue["category"], string> = {
  bank_details: "There was a problem with the payout account it was sent to.",
  verification: "The payment processor needs more information before it can pay this account.",
  temporary: "A temporary problem with the payment processor stopped it. Your payout details don’t need to change.",
  below_minimum: "The amount was below the minimum for your payout currency. You don’t need to do anything.",
  support: "Gumroad needs to check this one. Changing your payout details won’t fix it.",
  unknown: "We don’t have a specific reason for this.",
};

export const PayoutIssueNotice = ({
  issue,
  paused,
  canOpenSettings,
}: {
  issue: PayoutIssue;
  paused: boolean;
  canOpenSettings: boolean;
}) => {
  const needsUpdate =
    (issue.category === "bank_details" || issue.category === "verification") && !issue.payout_details_updated;
  const needsSupport = issue.category === "support" || issue.category === "unknown";

  return (
    <Alert variant="warning" role="status">
      <p>
        <strong>
          Your payout from {issue.created_on} {issue.state === "returned" ? "was returned" : "failed"}.
        </strong>{" "}
        {explanations[issue.category]}{" "}
        {issue.payout_details_updated ? "Your payout account has changed since then. " : null}
        {needsUpdate ? (
          canOpenSettings ? (
            <>
              <a href={Routes.settings_payments_path()}>Check your payout settings</a>.{" "}
            </>
          ) : (
            "Ask an account admin to check the payout settings. "
          )
        ) : null}
        {paused ? "Payouts are currently paused. " : null}
        {needsSupport || needsUpdate ? <a href="mailto:support@gumroad.com">Contact Gumroad support</a> : null}
        {needsSupport || needsUpdate ? " if you need help." : null}
      </p>
    </Alert>
  );
};
