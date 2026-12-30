import React, { useState } from "react";
import { Icon } from "./icon";
import type { GoogleContactsProps } from "./types";
import { useGoogleContacts } from "./use-google-contacts";

const DEFAULT_DISABLED_STYLE: React.CSSProperties = { opacity: 0.6 };

export function GoogleContacts({
  clientId,
  apiKey,
  onSuccess,
  onFailure,
  onRequest,
  accessType = "online",
  buttonText = "Import from Gmail",
  children,
  className,
  disabled = false,
  disabledStyle = DEFAULT_DISABLED_STYLE,
  hostedDomain,
  icon = true,
  loginHint,
  maxResults = 999,
  prompt = "consent",
  redirectUri,
  render,
  style,
  tag: Tag = "button",
  theme = "light",
  type = "button",
  uxMode = "popup",
}: GoogleContactsProps) {
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);

  const { signIn } = useGoogleContacts({
    clientId,
    apiKey,
    onSuccess,
    onFailure,
    onRequest,
    accessType,
    hostedDomain,
    loginHint,
    maxResults,
    prompt,
    redirectUri,
    uxMode,
  });

  if (render) {
    return render({ onClick: signIn });
  }

  const isDark = theme === "dark";

  const baseStyle: React.CSSProperties = {
    backgroundColor: isDark ? "rgb(66, 133, 244)" : "#fff",
    display: "inline-flex",
    alignItems: "center",
    color: isDark ? "#fff" : "rgba(0, 0, 0, .54)",
    boxShadow:
      "0 2px 2px 0 rgba(0, 0, 0, .24), 0 0 1px 0 rgba(0, 0, 0, .24)",
    padding: 0,
    borderRadius: 2,
    border: "1px solid transparent",
    fontSize: 14,
    fontWeight: "500",
    fontFamily: "Roboto, sans-serif",
    cursor: disabled ? "default" : "pointer",
  };

  const computedStyle: React.CSSProperties = {
    ...baseStyle,
    ...(disabled && disabledStyle),
    ...(hovered && !disabled && { opacity: 0.9 }),
    ...(active &&
      !disabled && {
        backgroundColor: isDark ? "#3367D6" : "#eee",
        color: isDark ? "#fff" : "rgba(0, 0, 0, .54)",
        opacity: 1,
      }),
    ...style,
  };

  const sharedProps = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => {
      setHovered(false);
      setActive(false);
    },
    onMouseDown: () => setActive(true),
    onMouseUp: () => setActive(false),
    onClick: signIn,
    style: computedStyle,
    className,
  };

  const content = (
    <>
      {icon && <Icon active={active} />}
      <span
        style={{
          paddingRight: 10,
          fontWeight: 500,
          paddingLeft: icon ? 0 : 10,
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        {children ?? buttonText}
      </span>
    </>
  );

  if (Tag === "button") {
    return (
      <button {...sharedProps} type={type} disabled={disabled}>
        {content}
      </button>
    );
  }

  return React.createElement(Tag, sharedProps, content);
}
