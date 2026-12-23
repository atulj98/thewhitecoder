import { render, screen, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  it,
  vi,
} from "vitest";

let SheetPage: typeof import("../src/pages/SheetPage").default;
beforeAll(async () => {
  vi.stubEnv("VITE_STATIC_SITE", "1");
  vi.stubEnv("VITE_ACCOUNT_PROVIDER", "disabled");
  vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "");
  SheetPage = (await import("../src/pages/SheetPage")).default;
});
beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("Unexpected backend request"))),
  );
});
afterEach(cleanup);
afterAll(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function open(url: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/sheets/:slug" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

it("lets a signed-out student read the new OS curriculum without the old API", async () => {
  open("/sheets/os");
  await screen.findByRole("heading", { name: "Processes and address spaces" });
  expect(screen.getByText("10 steps · 90 questions")).toBeTruthy();
  expect(
    screen.getByText("Study focus & resources").closest("details")?.open,
  ).toBe(true);
  expect(
    screen.getAllByRole("link", { name: /^Read reference for/ }),
  ).toHaveLength(3);
  expect(screen.queryByLabelText("Content coming soon")).toBeNull();
  for (const checkbox of screen.getAllByRole("checkbox"))
    expect((checkbox as HTMLInputElement).disabled).toBe(true);
  expect(fetch).not.toHaveBeenCalled();
});

it("opens a bookmarked System Design scenario with the correct selected question", async () => {
  open(
    "/sheets/system-design?step=requirements-and-estimation&topic=capacity-and-back-of-the-envelope-estimates&question=apply",
  );
  await screen.findByRole("heading", {
    name: "Capacity and back-of-the-envelope estimates",
  });
  expect(
    screen
      .getByRole("button", {
        name: "Estimate raw storage for 10 million daily events averaging 500 bytes and retained for 30 days.",
      })
      .getAttribute("aria-pressed"),
  ).toBe("true");
  expect(fetch).not.toHaveBeenCalled();
});
