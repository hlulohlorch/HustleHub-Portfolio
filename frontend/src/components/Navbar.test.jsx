import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Navbar from "./Navbar";

const mockLogout = vi.fn();
let mockAuth = {};

vi.mock("../context/AuthContext", () => ({
  useAuth: () => mockAuth,
}));

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );

describe("Navbar", () => {
  beforeEach(() => {
    mockLogout.mockReset();
    mockAuth = { user: null, logout: mockLogout };
  });

  it("shows log in and sign up when logged out", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: /log in/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /sign up/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /log out/i })).not.toBeInTheDocument();
  });

  it("shows client links and hides freelancer links", () => {
    mockAuth = {
      user: { fullName: "Test Client", role: "Client" },
      logout: mockLogout,
    };
    renderNavbar();

    expect(screen.getByRole("link", { name: /my bookings/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /payments/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^income$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /my listings/i })).not.toBeInTheDocument();
    expect(screen.getByText("(Client)")).toBeInTheDocument();
  });

  it("shows freelancer links and hides client links", () => {
    mockAuth = {
      user: { fullName: "Test Freelancer", role: "Freelancer" },
      logout: mockLogout,
    };
    renderNavbar();

    expect(screen.getByRole("link", { name: /my listings/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^income$/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /payments/i })).not.toBeInTheDocument();
    expect(screen.getByText("(Freelancer)")).toBeInTheDocument();
  });

  it("calls logout when the log out button is clicked", async () => {
    const user = userEvent.setup();
    mockAuth = {
      user: { fullName: "Test Client", role: "Client" },
      logout: mockLogout,
    };
    renderNavbar();

    await user.click(screen.getByRole("button", { name: /log out/i }));

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});