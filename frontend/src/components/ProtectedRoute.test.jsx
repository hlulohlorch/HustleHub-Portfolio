import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ProtectedRoute from "./ProtectedRoute";

let mockAuth = {};

vi.mock("../context/AuthContext", () => ({
  useAuth: () => mockAuth,
}));

const renderAt = (roles) =>
  render(
    <MemoryRouter initialEntries={["/secret"]}>
      <Routes>
        <Route path="/login" element={<div>Login page</div>} />
        <Route path="/" element={<div>Home page</div>} />
        <Route element={<ProtectedRoute roles={roles} />}>
          <Route path="/secret" element={<div>Secret page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe("ProtectedRoute", () => {
  beforeEach(() => {
    mockAuth = { user: null, loading: false };
  });

  it("redirects a logged out user to the login page", () => {
    renderAt();

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Secret page")).not.toBeInTheDocument();
  });

  it("shows the page to a logged in user", () => {
    mockAuth = { user: { role: "Client" }, loading: false };
    renderAt();

    expect(screen.getByText("Secret page")).toBeInTheDocument();
  });

  it("redirects a user with the wrong role to home", () => {
    mockAuth = { user: { role: "Client" }, loading: false };
    renderAt(["Freelancer"]);

    expect(screen.getByText("Home page")).toBeInTheDocument();
    expect(screen.queryByText("Secret page")).not.toBeInTheDocument();
  });

  it("allows a user with the right role", () => {
    mockAuth = { user: { role: "Freelancer" }, loading: false };
    renderAt(["Freelancer"]);

    expect(screen.getByText("Secret page")).toBeInTheDocument();
  });

  it("renders nothing while auth is still loading", () => {
    mockAuth = { user: null, loading: true };
    renderAt();

    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
    expect(screen.queryByText("Secret page")).not.toBeInTheDocument();
  });
});