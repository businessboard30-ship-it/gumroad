# frozen_string_literal: true

require "spec_helper"

describe PayoutsPresenter, "#latest_payout_issue" do
  let(:seller) { create(:user) }
  let(:presenter) { described_class.new(seller:) }

  it "returns nil without payouts" do
    expect(presenter.latest_payout_issue).to be_nil
  end

  it "describes a returned payout without exposing the processor code" do
    create(:payment, user: seller, state: "returned", failure_reason: "account_closed")

    expect(presenter.latest_payout_issue).to include(state: "returned", category: :bank_details)
    expect(presenter.latest_payout_issue.values).not_to include("account_closed")
  end

  it "treats an unrecognized reason as unknown" do
    create(:payment, user: seller, state: "failed", failure_reason: "something_new")

    expect(presenter.latest_payout_issue).to include(category: :unknown)
  end

  it "skips a failure that the payout note already explains" do
    create(:payment, user: seller, processor: PayoutProcessorType::STRIPE, state: "failed", failure_reason: "no_account")

    expect(presenter.latest_payout_issue).to be_nil
  end

  it "clears once a newer payout succeeds or is processing" do
    create(:payment, user: seller, state: "failed", created_at: 2.days.ago)
    create(:payment, user: seller, state: "processing")

    expect(presenter.latest_payout_issue).to be_nil
  end

  it "never reads another seller's payouts" do
    create(:payment, state: "returned")

    expect(presenter.latest_payout_issue).to be_nil
  end
end
