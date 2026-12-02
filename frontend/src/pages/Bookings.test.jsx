import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Bookings from "./Bookings";

const mockApi = vi.fn();
let mockAuth = {};

vi.mock("../context/AuthContext", () => ({
  useAuth: () => mockAuth,
}));

vi.mock("../api/client", () => ({
  api: (...args) => mockApi(...args),
  errorMessage: (err) => err.message,
}));

const makeBooking = (status) => ({
  _id: "b1",
  listing: { title: "Logo design" },
  client: { fullName: "Client One" },
  freelancer: { fullName: "Free Lancer" },
  status,
  bookingDate: "2026-12-01T10:00:00.000Z",
  priceAtBooking: 500,
  notes: "",
});

describe("Bookings page", () => {
  beforeEach(() => {
    mockApi.mockReset();
    mockAuth = { user: { role: "Client" } };
  });

  it("shows the bookings returned by the API", async () => {
    mockApi.mockResolvedValue([makeBooking("requested")]);
    render(<Bookings />);

    expect(await screen.findByText("Logo design")).toBeInTheDocument();
    expect(screen.getByText(/Free Lancer/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /my bookings/i })).toBeInTheDocument();
  });

  it("shows a message when there are no bookings", async () => {
    mockApi.mockResolvedValue([]);
    render(<Bookings />);

    expect(await screen.findByText("No bookings yet.")).toBeInTheDocument();
  });

  it("shows an error when the API fails", async () => {
    mockApi.mockRejectedValue(new Error("Network down"));
    render(<Bookings />);

    expect(await screen.findByText("Network down")).toBeInTheDocument();
  });

  it("lets a freelancer accept or decline a requested booking", async () => {
    mockAuth = { user: { role: "Freelancer" } };
    mockApi.mockResolvedValue([makeBooking("requested")]);
    render(<Bookings />);

    expect(await screen.findByRole("button", { name: /accept/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /decline/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /cancel request/i })).not.toBeInTheDocument();
  });

  it("only lets a client cancel a requested booking", async () => {
    mockApi.mockResolvedValue([makeBooking("requested")]);
    render(<Bookings />);

    expect(await screen.findByRole("button", { name: /cancel request/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /accept/i })).not.toBeInTheDocument();
  });

  it("sends a PATCH request when the freelancer clicks accept", async () => {
    const user = userEvent.setup();
    mockAuth = { user: { role: "Freelancer" } };
    mockApi.mockResolvedValue([makeBooking("requested")]);
    render(<Bookings />);

    await user.click(await screen.findByRole("button", { name: /accept/i }));

    expect(mockApi).toHaveBeenCalledWith("/bookings/b1/accept", { method: "PATCH" });
  });

  it("does not confirm delivery if the client cancels the pop-up", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    mockApi.mockResolvedValue([makeBooking("delivered")]);
    render(<Bookings />);

    await user.click(await screen.findByRole("button", { name: /confirm delivery/i }));

    expect(mockApi).not.toHaveBeenCalledWith("/bookings/b1/confirm", { method: "PATCH" });
  });
});