import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Register from "./Register";

const mockRegister = vi.fn();

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ register: mockRegister }),
}));

vi.mock("../api/client", () => ({
  errorMessage: (err) => err.message,
}));

const renderRegister = () =>
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );

describe("Register page", () => {
  beforeEach(() => {
    mockRegister.mockReset();
  });

  it("renders the heading, all fields and the button", () => {
    renderRegister();

    expect(
      screen.getByRole("heading", { name: /create an account/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/i want to/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign up/i })).toBeInTheDocument();
  });

  it("defaults the role to Client", () => {
    renderRegister();

    expect(screen.getByLabelText(/i want to/i)).toHaveValue("Client");
  });

  it("lets the user pick the Freelancer role", async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.selectOptions(screen.getByLabelText(/i want to/i), "Freelancer");

    expect(screen.getByLabelText(/i want to/i)).toHaveValue("Freelancer");
  });

  it("calls register with all four values on submit", async () => {
    const user = userEvent.setup();
    mockRegister.mockResolvedValue({});
    renderRegister();

    await user.type(screen.getByLabelText(/full name/i), "Test User");
    await user.type(screen.getByLabelText(/email/i), "test@hustlehub.com");
    await user.type(screen.getByLabelText(/password/i), "test123");
    await user.selectOptions(screen.getByLabelText(/i want to/i), "Freelancer");
    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(mockRegister).toHaveBeenCalledWith(
      "Test User",
      "test@hustlehub.com",
      "test123",
      "Freelancer"
    );
  });

  it("shows an error message when registration fails", async () => {
    const user = userEvent.setup();
    mockRegister.mockRejectedValue(
      new Error("A user with that email already exists.")
    );
    renderRegister();

    await user.type(screen.getByLabelText(/full name/i), "Test User");
    await user.type(screen.getByLabelText(/email/i), "test@hustlehub.com");
    await user.type(screen.getByLabelText(/password/i), "test123");
    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText("A user with that email already exists.")
    ).toBeInTheDocument();
  });
});