import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PlantExplorer } from "@/components/smart-plant/PlantExplorer";
import { RewardsSimulator } from "@/components/onetap/RewardsSimulator";
import { Terminal } from "@/components/terminal/Terminal";
import { DroneTracker } from "@/components/projects/DroneTracker";

describe("PlantExplorer", () => {
  it("is clearly labeled as demo data", () => {
    render(<PlantExplorer />);
    expect(screen.getByText(/demo mode/i)).toBeInTheDocument();
    expect(screen.getByText(/not from a physical device/i)).toBeInTheDocument();
  });

  it("updates the info panel when a component is selected", async () => {
    render(<PlantExplorer />);
    expect(screen.getByRole("heading", { name: "ESP32 microcontroller" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "BH1750" }));
    expect(screen.getByRole("heading", { name: "BH1750" })).toBeInTheDocument();
    expect(screen.getByText("Light intensity in lux.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "BH1750" })).toBeChecked();
  });

  it("responds to the soil-moisture threshold", () => {
    render(<PlantExplorer />);
    const slider = screen.getByLabelText("Minimum soil moisture");
    fireEvent.change(slider, { target: { value: "80" } });
    expect(screen.getByText("Below threshold")).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: "10" } });
    expect(screen.getByText("Within threshold")).toBeInTheDocument();
  });
});

describe("RewardsSimulator", () => {
  it("shows an empty state before running", () => {
    render(<RewardsSimulator />);
    expect(screen.getByText(/Pick a merchant and an amount/)).toBeInTheDocument();
  });

  it("selects Dining Rewards for $50 at a restaurant", async () => {
    render(<RewardsSimulator />);
    await userEvent.click(screen.getByRole("button", { name: "Find best card" }));
    const list = await screen.findByRole("list", { name: "Every card compared" }, { timeout: 2000 });
    const winner = within(list).getByText("SELECTED").closest("li")!;
    expect(winner).toHaveTextContent("Dining Rewards");
    expect(winner).toHaveTextContent("$2.00");
  });

  it("validates the amount", async () => {
    render(<RewardsSimulator />);
    const amount = screen.getByLabelText("Purchase amount");
    await userEvent.clear(amount);
    await userEvent.type(amount, "abc");
    await userEvent.click(screen.getByRole("button", { name: "Find best card" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/dollar amount/);
    expect(amount).toHaveAttribute("aria-invalid", "true");
  });

  it("excludes a card switched off in the wallet", async () => {
    render(<RewardsSimulator />);
    const toggles = screen.getAllByRole("checkbox", { name: "Use this card" });
    await userEvent.click(toggles[1]); // Dining Rewards (wallet #2)
    await userEvent.click(screen.getByRole("button", { name: "Find best card" }));
    const list = await screen.findByRole("list", { name: "Every card compared" }, { timeout: 2000 });
    expect(within(list).getByText("SELECTED").closest("li")).not.toHaveTextContent("Dining Rewards");
    expect(within(list).getByText("Switched off in your wallet.")).toBeInTheDocument();
  });
});

describe("Terminal UI", () => {
  it("runs commands, recalls history, and clears", async () => {
    render(<Terminal />);
    const input = screen.getByLabelText(/command input/);
    await userEvent.type(input, "pwd{Enter}");
    expect(screen.getByRole("log")).toHaveTextContent("/home/amer");
    await userEvent.type(input, "nope{Enter}");
    expect(screen.getByRole("log")).toHaveTextContent("command not found: nope");
    await userEvent.type(input, "{ArrowUp}");
    expect(input).toHaveValue("nope");
    await userEvent.type(input, "{ArrowDown}");
    expect(input).toHaveValue("");
    await userEvent.type(input, "clear{Enter}");
    expect(screen.getByRole("log")).not.toHaveTextContent("/home/amer");
  });

  it("completes paths with Tab", async () => {
    render(<Terminal />);
    const input = screen.getByLabelText(/command input/);
    await userEvent.type(input, "cd pro");
    await userEvent.keyboard("{Tab}");
    expect(input).toHaveValue("cd projects/");
  });
});

describe("RewardsSimulator tap", () => {
  it("tapping the OneTap card prints the same receipt", async () => {
    render(<RewardsSimulator />);
    await userEvent.click(screen.getByRole("button", { name: "Tap the OneTap card on the reader" }));
    const list = await screen.findByRole("list", { name: "Every card compared" }, { timeout: 2000 });
    expect(within(list).getByText("SELECTED").closest("li")).toHaveTextContent("Dining Rewards");
    expect(screen.getByText(/NO MONEY MOVED/)).toBeInTheDocument();
  });
});

describe("DroneTracker", () => {
  it("identifies you via the keyboard, follows, and lets go with Escape", async () => {
    render(<DroneTracker />);
    const frame = screen.getByRole("application");
    frame.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(await screen.findByText("Person identified. The drone is following you.", {}, { timeout: 2000 })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByText(/Target lost|No one in view/)).toBeInTheDocument();
  });
});

describe("Terminal UI under hostile input", () => {
  it("keeps working and renders markup as plain text", async () => {
    const { container } = render(<Terminal />);
    const input = screen.getByLabelText(/command input/);
    for (const evil of ["open constructor", "cd __proto__", "sudo rm -rf /", "<img src=x onerror=alert(1)>", "'", "ls; rm *", "😀"]) {
      await userEvent.clear(input);
      await userEvent.type(input, evil.replace(/[{[]/g, (c) => c + c));
      await userEvent.keyboard("{Enter}");
    }
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("log")).toHaveTextContent("<img src=x onerror=alert(1)>");
    expect(screen.getByRole("log")).toHaveTextContent("unsupported destination: constructor");
    await userEvent.type(input, "pwd{Enter}");
    expect(screen.getByRole("log")).toHaveTextContent("/home/amer");
  });
});
