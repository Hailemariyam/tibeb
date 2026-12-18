import { act, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { describe, expect, it, vi } from "vitest";
import {
  AccountRecoveryPage,
  AuthErrorPage,
  EmailVerificationPage,
  ForgotPasswordPage,
  LoginPage,
  OtpVerificationPage,
  RegisterPage,
  ResetPasswordPage,
  SessionExpiredPage,
  TwoFactorPage,
  maskEmail,
  maskPhone,
} from "../index.js";

const STRONG = "Correct-Horse-7";

describe("LoginPage", () => {
  it("validates, signs in and shows a failed attempt's message", async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("That email and password don't match."))
      .mockResolvedValueOnce(undefined);
    render(<LoginPage onSubmit={onSubmit} forgotPasswordHref="/forgot" registerHref="/join" />);

    const form = screen.getByRole("form", { name: "Welcome back" });
    await user.click(within(form).getByRole("button", { name: "Sign in" }));
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Enter your email");
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Enter your password");

    await user.type(screen.getByLabelText("Email"), "selam@");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(
      "Enter an email like name@example.com",
    );

    await user.type(screen.getByLabelText("Email"), "example.com");
    await user.click(screen.getByRole("checkbox", { name: "Keep me signed in on this device" }));
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "That email and password don't match.",
    );
    expect(onSubmit).toHaveBeenLastCalledWith(
      { identifier: "selam@example.com", password: "secret", remember: true },
      expect.anything(),
    );

    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
    expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute(
      "href",
      "/forgot",
    );
    expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute(
      "href",
      "/join",
    );
  });

  it("signs in with a phone number, through providers and the router's link", async () => {
    const user = userEvent.setup();
    const RouterLink = ({ children, ...props }: LinkComponentProps) => (
      <a data-router="" {...props}>
        {children}
      </a>
    );
    const google = vi.fn().mockRejectedValue(new Error("The popup was closed."));
    render(
      <LinkProvider linkComponent={RouterLink}>
        <LoginPage
          identifier="phone"
          onSubmit={vi.fn()}
          remember={false}
          forgotPasswordHref="/forgot"
          providers={[{ id: "google", label: "Google", onSelect: google }]}
        />
      </LinkProvider>,
    );
    expect(screen.getByLabelText("Phone number")).toHaveAttribute("type", "tel");
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("data-router");
    expect(screen.getByRole("separator")).toHaveTextContent("or");

    await user.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(google).toHaveBeenCalled();
    expect(await screen.findByText("The popup was closed.")).toBeInTheDocument();
  });
});

describe("RegisterPage", () => {
  it("rates the password, requires the terms and submits", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RegisterPage onSubmit={onSubmit} termsHref="/terms" privacyHref="/privacy" />);
    await user.type(screen.getByLabelText("Full name"), "Selam Bekele");
    await user.type(screen.getByLabelText("Work email"), "selam@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    expect(screen.getByRole("progressbar", { name: "Password strength" })).toHaveAttribute(
      "aria-valuetext",
      "Too weak",
    );
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription(
      "Meet every requirement below",
    );
    expect(screen.getByRole("checkbox")).toHaveAccessibleDescription(
      "Accept the terms to continue",
    );

    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), STRONG);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Strong");
    expect(screen.getByRole("link", { name: "terms of service" })).toHaveAttribute(
      "href",
      "/terms",
    );
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        { name: "Selam Bekele", email: "selam@example.com", password: STRONG, acceptTerms: true },
        expect.anything(),
      ),
    );
  });
});

describe("ForgotPasswordPage and ResetPasswordPage", () => {
  it("confirms the link went out, waits to resend and can start over", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ForgotPasswordPage onSubmit={onSubmit} loginHref="/login" />);
    await user.type(screen.getByLabelText("Email"), "selam.bekele@example.com");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    const heading = await screen.findByRole("heading", { name: "Check your email" });
    expect(heading.parentElement?.parentElement).toHaveFocus();
    expect(screen.getByText(/se••••••••••@example\.com/)).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith("selam.bekele@example.com");
    expect(screen.getByRole("button", { name: "Send again in 30s" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Use a different email" }));
    expect(screen.getByLabelText("Email")).toHaveValue("selam.bekele@example.com");
    expect(screen.getByRole("link", { name: "Back to sign in" })).toHaveAttribute("href", "/login");
  });

  it("checks the new password twice, then confirms the change", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ResetPasswordPage onSubmit={onSubmit} loginHref="/login" />);
    await user.type(screen.getByLabelText("New password"), STRONG);
    await user.type(screen.getByLabelText("Confirm new password"), "Correct-Horse-8");
    await user.click(screen.getByRole("button", { name: "Update password" }));
    expect(screen.getByLabelText("Confirm new password")).toHaveAccessibleDescription(
      "The passwords don't match",
    );
    await user.clear(screen.getByLabelText("Confirm new password"));
    await user.type(screen.getByLabelText("Confirm new password"), STRONG);
    await user.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByRole("heading", { name: "Password updated" })).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith({ password: STRONG, signOutEverywhere: true });
    expect(screen.getByRole("link", { name: "Continue to sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});

describe("OtpVerificationPage and TwoFactorPage", () => {
  it("verifies a full code, clears a wrong one and marks success", async () => {
    const user = userEvent.setup();
    const onVerify = vi
      .fn()
      .mockRejectedValueOnce(new Error("That code has expired."))
      .mockResolvedValueOnce(undefined);
    render(
      <OtpVerificationPage
        destination={maskPhone("+251 911 234 567")}
        onVerify={onVerify}
        onResend={vi.fn()}
      />,
    );
    expect(screen.getByText("We sent a 6-digit code to +251 ••• ••• 567.")).toBeInTheDocument();
    const input = screen.getByRole("textbox", { name: "Verification code" });
    await user.click(input);
    await user.keyboard("123456");
    expect(await screen.findByRole("alert")).toHaveTextContent("That code has expired.");
    expect(input).toHaveValue("");
    expect(input).toBeInvalid();
    // Checking disabled the field; it takes focus back for the next attempt.
    await waitFor(() => expect(input).toBeEnabled());
    expect(input).toHaveFocus();

    await user.keyboard("654321");
    expect(await screen.findByRole("button", { name: "Verified" })).toBeDisabled();
    expect(onVerify).toHaveBeenLastCalledWith("654321");
    expect(screen.queryByRole("button", { name: /new code/i })).not.toBeInTheDocument();
  });

  it("switches to a backup code, keeps focus in the field and trusts the device", async () => {
    const user = userEvent.setup();
    const onVerify = vi.fn();
    render(<TwoFactorPage onVerify={onVerify} methods={["app", "backup"]} />);
    expect(screen.getByRole("textbox", { name: "Verification code" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Use a backup code" }));
    const backup = screen.getByRole("textbox", { name: "Backup code" });
    expect(backup).toHaveFocus();
    await user.type(backup, "4f7k-29qx");
    await user.click(screen.getByRole("checkbox", { name: /for 30 days/ }));
    await user.click(screen.getByRole("button", { name: "Verify" }));
    await waitFor(() =>
      expect(onVerify).toHaveBeenCalledWith({
        method: "backup",
        code: "4F7K-29QX",
        trustDevice: true,
      }),
    );
    expect(screen.getByRole("button", { name: "Use your authenticator app" })).toBeInTheDocument();
  });
});

describe("Verification, session and error states", () => {
  it("shows each email verification state", () => {
    const { rerender } = render(
      <EmailVerificationPage status="pending" email="selam@example.com" onResend={vi.fn()} />,
    );
    expect(screen.getByRole("heading", { name: "Check your inbox" })).toBeInTheDocument();
    expect(screen.getByText(/se•••@example\.com/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send again in 30s" })).toBeDisabled();

    rerender(<EmailVerificationPage status="verifying" email="selam@example.com" />);
    expect(screen.getByRole("status")).toHaveTextContent("Verifying your email");

    rerender(
      <EmailVerificationPage status="expired" email="selam@example.com" onResend={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: "Send a new link" })).toBeEnabled();

    rerender(
      <EmailVerificationPage status="verified" email="selam@example.com" continueHref="/app" />,
    );
    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/app");
  });

  it("unlocks a session in place", async () => {
    const user = userEvent.setup();
    const onUnlock = vi.fn().mockRejectedValueOnce(new Error("Wrong password."));
    render(
      <SessionExpiredPage
        reason="inactive"
        user={{ name: "Selam Bekele", email: "selam@example.com" }}
        onUnlock={onUnlock}
        signInHref="/login"
      />,
    );
    expect(screen.getByRole("heading", { name: "Locked while you were away" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("button", { name: "Unlock" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong password.");
    expect(onUnlock).toHaveBeenCalledWith("secret");
    expect(
      screen.getByRole("link", { name: "Not you? Sign in with another account" }),
    ).toHaveAttribute("href", "/login");
  });

  it("counts down a lock and offers copyable details", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-15T09:00:00Z"));
      render(
        <AuthErrorPage
          kind="account-locked"
          unlockAt={new Date("2026-12-15T09:05:00Z")}
          onRetry={vi.fn()}
          code="AUTH-429"
          reference="req_7f3a91"
        />,
      );
      expect(screen.getByRole("status")).toHaveTextContent("Try again in 5 minutes.");
      expect(screen.getByRole("button", { name: "Try again" })).toBeDisabled();
      expect(screen.getByText("Technical details")).toBeInTheDocument();
      expect(screen.getByText("req_7f3a91")).toBeInTheDocument();

      act(() => void vi.advanceTimersByTime(5 * 60_000));
      expect(screen.getByRole("status")).toHaveTextContent("You can try again now.");
      expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("AccountRecoveryPage", () => {
  const options = [
    { id: "mail", kind: "email" as const, label: "Email to se•••@example.com" },
    { id: "codes", kind: "backup-code" as const, label: "A backup code" },
  ];

  it("finds the account, sends a code, verifies it and moves focus at each step", async () => {
    const user = userEvent.setup();
    const onFindAccount = vi.fn().mockResolvedValue(options);
    const onSendCode = vi.fn();
    const onVerify = vi.fn();
    render(
      <AccountRecoveryPage
        onFindAccount={onFindAccount}
        onSendCode={onSendCode}
        onVerify={onVerify}
        completeHref="/reset"
      />,
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter the email, phone number or username on the account",
    );
    await user.type(screen.getByLabelText("Email, phone or username"), "selam@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", { name: "How should we confirm it's you?" }),
    ).toHaveFocus();
    expect(onFindAccount).toHaveBeenCalledWith("selam@example.com");
    expect(screen.getByRole("radio", { name: "Email to se•••@example.com" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Send code" }));

    expect(await screen.findByRole("heading", { name: "Enter your code" })).toHaveFocus();
    expect(onSendCode).toHaveBeenCalledWith(options[0]);
    await user.click(screen.getByRole("textbox", { name: "Verification code" }));
    await user.keyboard("246810");

    expect(await screen.findByRole("heading", { name: "It's you" })).toHaveFocus();
    expect(onVerify).toHaveBeenCalledWith(options[0], "246810");
    expect(screen.getByRole("link", { name: "Choose a new password" })).toHaveAttribute(
      "href",
      "/reset",
    );
  });

  it("sends people to support when there is no way to recover", async () => {
    const user = userEvent.setup();
    render(
      <AccountRecoveryPage
        onFindAccount={() => []}
        onSendCode={vi.fn()}
        onVerify={vi.fn()}
        supportHref="/support"
      />,
    );
    await user.type(screen.getByLabelText("Email, phone or username"), "nobody");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(
      await screen.findByRole("heading", { name: "We can't confirm it's you here" }),
    ).toHaveFocus();
    expect(screen.getByRole("link", { name: "Contact support" })).toHaveAttribute(
      "href",
      "/support",
    );
  });
});

describe("masking", () => {
  it("hides most of an email or phone number", () => {
    expect(maskEmail("selam.bekele@example.com")).toBe("se••••••••••@example.com");
    expect(maskEmail("abc@example.com")).toBe("a•••@example.com");
    expect(maskEmail("not-an-email")).toBe("not-an-email");
    expect(maskPhone("+251 911 234 567")).toBe("+251 ••• ••• 567");
    expect(maskPhone("0911234567", 2)).toBe("••••••••67");
  });
});
