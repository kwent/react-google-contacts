import { describe, test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { GoogleContacts } from "../src";

const defaultProps = {
  clientId: "TEST_CLIENT_ID",
  apiKey: "TEST_API_KEY",
  onSuccess: vi.fn(),
  onFailure: vi.fn(),
};

describe("GoogleContacts", () => {
  test("renders button with default text", () => {
    render(<GoogleContacts {...defaultProps} />);
    expect(screen.getByText("Import from Gmail")).toBeInTheDocument();
  });

  test("renders button with custom text", () => {
    render(<GoogleContacts {...defaultProps} buttonText="Load Contacts" />);
    expect(screen.getByText("Load Contacts")).toBeInTheDocument();
  });

  test("renders children over buttonText", () => {
    render(
      <GoogleContacts {...defaultProps} buttonText="Ignored">
        Custom Child
      </GoogleContacts>,
    );
    expect(screen.getByText("Custom Child")).toBeInTheDocument();
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
  });

  test("applies custom className", () => {
    render(<GoogleContacts {...defaultProps} className="my-class" />);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("my-class");
  });

  test("renders as button by default", () => {
    render(<GoogleContacts {...defaultProps} />);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  test("renders custom tag", () => {
    const { container } = render(
      <GoogleContacts {...defaultProps} tag="div" />,
    );
    expect(container.querySelector("div")).toBeInTheDocument();
  });

  test("disabled button has disabled attribute", () => {
    render(<GoogleContacts {...defaultProps} disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  test("renders custom component via render prop", () => {
    render(
      <GoogleContacts
        {...defaultProps}
        render={({ onClick }) => (
          <button onClick={onClick} type="button">
            Custom Button
          </button>
        )}
      />,
    );
    expect(screen.getByText("Custom Button")).toBeInTheDocument();
  });

  test("renders Google icon by default", () => {
    const { container } = render(<GoogleContacts {...defaultProps} />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  test("hides Google icon when icon=false", () => {
    const { container } = render(
      <GoogleContacts {...defaultProps} icon={false} />,
    );
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });

  test("dark theme applies dark background", () => {
    render(<GoogleContacts {...defaultProps} theme="dark" />);
    const button = screen.getByRole("button");
    expect(button.style.backgroundColor).toBe("rgb(66, 133, 244)");
  });

  test("light theme applies white background", () => {
    render(<GoogleContacts {...defaultProps} theme="light" />);
    const button = screen.getByRole("button");
    expect(button.style.backgroundColor).toBe("rgb(255, 255, 255)");
  });
});
