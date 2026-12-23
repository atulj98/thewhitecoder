import { act, render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Account } from "../src/api/account";
import AccountSessionSync from "../src/components/AccountSessionSync";

const mock = vi.hoisted(() => ({ watch: vi.fn(), cleanup: vi.fn() }));
vi.mock("../src/api/account", () => ({ watchAccountChanges: mock.watch }));
const alice: Account = {
  user: { id: "alice", name: "Alice", email: "alice@example.test" },
  csrf_token: "",
};
let notify: (account: Account | null) => void;
beforeEach(() => {
  vi.clearAllMocks();
  mock.watch.mockImplementation(async (listener) => {
    notify = listener;
    return mock.cleanup;
  });
});
describe("Account session changes", () => {
  it("clears private caches on account replacement while retaining public lessons", async () => {
    const client = new QueryClient();
    client.setQueryData(["account"], alice);
    client.setQueryData(["progress", "alice", "dsa"], { completed: 5 });
    client.setQueryData(["question-notes", "alice", "dsa", "question"], {
      notes: "Private",
    });
    client.setQueryData(["sheet", "dsa"], { title: "DSA" });
    const view = render(
      <QueryClientProvider client={client}>
        <AccountSessionSync />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(mock.watch).toHaveBeenCalled());
    act(() => notify({ ...alice, user: { ...alice.user, id: "bob" } }));
    await waitFor(() =>
      expect(client.getQueryData<Account>(["account"])?.user.id).toBe("bob"),
    );
    expect(client.getQueryData(["progress", "alice", "dsa"])).toBeUndefined();
    expect(
      client.getQueryData(["question-notes", "alice", "dsa", "question"]),
    ).toBeUndefined();
    expect(client.getQueryData(["sheet", "dsa"])).toEqual({ title: "DSA" });
    view.unmount();
    expect(mock.cleanup).toHaveBeenCalledOnce();
    client.clear();
  });
  it("keeps same-account state on a token refresh and clears it at sign-out", async () => {
    const client = new QueryClient();
    client.setQueryData(["account"], alice);
    client.setQueryData(["progress", "alice", "dsa"], { completed: 5 });
    const view = render(
      <QueryClientProvider client={client}>
        <AccountSessionSync />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(mock.watch).toHaveBeenCalled());
    act(() => notify(alice));
    await waitFor(() =>
      expect(client.getQueryData(["account"])).toEqual(alice),
    );
    expect(client.getQueryData(["progress", "alice", "dsa"])).toEqual({
      completed: 5,
    });
    act(() => notify(null));
    await waitFor(() => expect(client.getQueryData(["account"])).toBeNull());
    expect(client.getQueryData(["progress", "alice", "dsa"])).toBeUndefined();
    view.unmount();
    client.clear();
  });
});
