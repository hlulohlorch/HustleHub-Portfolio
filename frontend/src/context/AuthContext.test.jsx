import { render, screen, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

const mockApi = vi.fn();
const mockGetToken = vi.fn();
const mockSetToken = vi.fn();
const mockClearToken = vi.fn();

vi.mock("../api/client", () => ({
  api: (...args) => mockApi(...args),
  getToken: () => mockGetToken(),
  setToken: (t) => mockSetToken(t),
  clearToken: () => mockClearToken(),
}));

function Consumer() {
  const { user, loading, login, logout } = useAuth();
  return (
    <div>
      <p data-testid="status">
        {loading ? "loading" : user ? user.fullName : "no user"}
      </p>
      <button onClick={() => login("a@b.com", "pw123")}>do login</button>
      <button onClick={logout}>do logout</button>
    </div>
  );
}

const renderProvider = () =>
  render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>
  );

describe("AuthContext", () => {
  beforeEach(() => {
    mockApi.mockReset();
    mockGetToken.mockReset();
    mockSetToken.mockReset();
    mockClearToken.mockReset();
  });

  it("has no user when there is no saved token", async () => {
    mockGetToken.mockReturnValue(null);
    renderProvider();

    expect(await screen.findByText("no user")).toBeInTheDocument();
    expect(mockApi).not.toHaveBeenCalled();
  });

  it("restores the user from a saved token", async () => {
    mockGetToken.mockReturnValue("saved-token");
    mockApi.mockResolvedValue({
      _id: "u1",
      fullName: "Restored User",
      email: "r@hustlehub.com",
      role: "Client",
    });
    renderProvider();

    expect(await screen.findByText("Restored User")).toBeInTheDocument();
    expect(mockApi).toHaveBeenCalledWith("/auth/me");
  });

  it("clears the token when the saved token is rejected", async () => {
    mockGetToken.mockReturnValue("bad-token");
    mockApi.mockRejectedValue(new Error("Invalid token"));
    renderProvider();

    expect(await screen.findByText("no user")).toBeInTheDocument();
    expect(mockClearToken).toHaveBeenCalled();
  });

  it("logs in, saves the token and sets the user", async () => {
    const user = userEvent.setup();
    mockGetToken.mockReturnValue(null);
    mockApi.mockResolvedValue({
      token: "new-token",
      user: { fullName: "Logged In User", role: "Freelancer" },
    });
    renderProvider();
    await screen.findByText("no user");

    await user.click(screen.getByRole("button", { name: /do login/i }));

    expect(await screen.findByText("Logged In User")).toBeInTheDocument();
    expect(mockApi).toHaveBeenCalledWith("/auth/login", {
      method: "POST",
      body: { email: "a@b.com", password: "pw123" },
    });
    expect(mockSetToken).toHaveBeenCalledWith("new-token");
  });

  it("logs out, revokes the server session and clears the token", async () => {
  const user = userEvent.setup();
  mockGetToken.mockReturnValue(null);

  mockApi.mockResolvedValue({
    token: "new-token",
    user: { fullName: "Logged In User", role: "Client" },
  });

  renderProvider();
  await screen.findByText("no user");

  await user.click(screen.getByRole("button", { name: /do login/i }));
  await screen.findByText("Logged In User");

  // Simulate the token saved by the login process.
  mockGetToken.mockReturnValue("new-token");

  await user.click(screen.getByRole("button", { name: /do logout/i }));

  expect(await screen.findByText("no user")).toBeInTheDocument();
  expect(mockApi).toHaveBeenCalledWith("/auth/logout", {
    method: "POST",
  });
  expect(mockClearToken).toHaveBeenCalled();
});


  it("logs the user out when the API says the token expired", async () => {
    const user = userEvent.setup();
    mockGetToken.mockReturnValue(null);
    mockApi.mockResolvedValue({
      token: "new-token",
      user: { fullName: "Logged In User", role: "Client" },
    });
    renderProvider();
    await screen.findByText("no user");
    await user.click(screen.getByRole("button", { name: /do login/i }));
    await screen.findByText("Logged In User");

    act(() => {
      window.dispatchEvent(new Event("auth:expired"));
    });

    await waitFor(() =>
      expect(screen.getByTestId("status")).toHaveTextContent("no user")
    );
  });
});