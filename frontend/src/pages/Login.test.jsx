import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Login from "./Login";

// fake login function so we never call the real API
const mockLogin = vi.fn();

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ login: mockLogin }),
}));

vi.mock("../api/client", () => ({
  errorMessage: (err) => err.message,
}));

const renderLogin = () =>
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

describe("Login page", () => {
  beforeEach(() => {
    mockLogin.mockReset();
  });

  it("renders the heading, both fields and the button", () => {
    renderLogin();

    expect(screen.getByRole("heading", { name: /log in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument();
  });

  it("has a link to the register page", () => {
    renderLogin();

    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute(
      "href",
      "/register"
    );
  });

  it("lets the user type into the email and password fields", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/email/i), "test@hustlehub.com");
    await user.type(screen.getByLabelText(/password/i), "test123");

    expect(screen.getByLabelText(/email/i)).toHaveValue("test@hustlehub.com");
    expect(screen.getByLabelText(/password/i)).toHaveValue("test123");
  });

  it("calls login with the typed email and password on submit", async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({ role: "Client" });
    renderLogin();

    await user.type(screen.getByLabelText(/email/i), "test@hustlehub.com");
    await user.type(screen.getByLabelText(/password/i), "test123");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    expect(mockLogin).toHaveBeenCalledWith("test@hustlehub.com", "test123");
  });

  it("shows an error message when login fails", async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(new Error("Invalid email or password."));
    renderLogin();

    await user.type(screen.getByLabelText(/email/i), "test@hustlehub.com");
    await user.type(screen.getByLabelText(/password/i), "wrongpass1");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    expect(
      await screen.findByText("Invalid email or password.")
    ).toBeInTheDocument();
  });
});