import React, { useEffect, useState } from "react";
import { Modal } from "@mantine/core";
import styled from "styled-components";
import { LuArrowRight } from "react-icons/lu";
import {
  TODIAGRAM_ORIGIN,
  trackToDiagramOffer,
  trackToDiagramOpen,
} from "../../../lib/utils/todiagramHandoff";

const SESSION_KEY = "editor_choice_shown";
const OPEN_URL = `${TODIAGRAM_ORIGIN}/editor?utm_source=jsoncrack&utm_medium=promotion_modal`;
const TODIAGRAM_LOGO = "https://todiagram.com/logo.svg";

const StyledCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36px 32px 24px;
  text-align: center;
  color: #1f1f23;
  outline: none;

  @media only screen and (max-width: 480px) {
    padding: 28px 20px 20px;
  }
`;

const StyledEyebrow = styled.p`
  margin: 14px 0 0;
  font-size: 13px;
  font-weight: 500;
  color: #6b6b76;
`;

const StyledTitle = styled.h2`
  margin: 6px 0 0;
  font-size: 26px;
  line-height: 1.2;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #111114;
`;

const StyledText = styled.p`
  margin: 10px 0 0;
  max-width: 340px;
  font-size: 15px;
  line-height: 1.5;
  color: #55555f;
`;

const StyledOpenLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 48px;
  margin-top: 24px;
  border-radius: 12px;
  background: linear-gradient(135deg, #ff75b7, #fed761);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.12);
  color: #17171a;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: filter 0.15s ease;

  &:hover {
    filter: brightness(1.05);
  }

  &:focus-visible {
    outline: 2px solid #ff75b7;
    outline-offset: 2px;
  }
`;

const StyledStayButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 40px;
  margin-top: 6px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #6b6b76;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition:
    color 0.15s ease,
    background 0.15s ease;

  &:hover {
    color: #111114;
    background: #f2f2f5;
  }

  &:focus-visible {
    outline: 2px solid #ff75b7;
    outline-offset: 2px;
  }
`;

const StyledPrivacyLink = styled.a`
  margin-top: 14px;
  font-size: 11px;
  color: #9a9aa4;
  text-decoration: underline;

  &:hover {
    color: #55555f;
  }
`;

// Session storage can be unavailable (blocked storage); then it shows on each load.
const wasDismissed = () => {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "true";
  } catch {
    return false;
  }
};

const rememberDismissed = () => {
  try {
    window.sessionStorage.setItem(SESSION_KEY, "true");
  } catch {
    // Nothing to remember it in.
  }
};

export const EditorChoiceModal = () => {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DISABLE_EXTERNAL_MODE !== "true" && !wasDismissed()) {
      setOpened(true);
      trackToDiagramOffer("promotion_modal");
    }
  }, []);

  // Either choice counts as an answer for the rest of this browser session.
  const handleDismiss = () => {
    setOpened(false);
    rememberDismissed();
  };

  // A plain link: ToDiagram opens as it does for anyone, without this page's data.
  const handleOpen = () => {
    trackToDiagramOpen("promotion_modal");
    handleDismiss();
  };

  if (!opened) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleDismiss}
      centered
      size={420}
      radius={20}
      padding={0}
      withCloseButton={false}
      overlayProps={{ color: "#000000", backgroundOpacity: 0.55, blur: 2 }}
      styles={{
        content: { background: "#ffffff", boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)" },
        body: { padding: 0 },
      }}
    >
      {/* Focus lands on the card, not the button, so nothing shows a ring on open. */}
      <StyledCard tabIndex={-1} data-autofocus>
        <img src={TODIAGRAM_LOGO} alt="" width={44} height={44} />
        <StyledEyebrow>From the makers of JSON Crack</StyledEyebrow>
        <StyledTitle>Meet ToDiagram</StyledTitle>
        <StyledText>
          Turn JSON, YAML, CSV and XML into clear diagrams you can edit, search and export.
        </StyledText>
        <StyledOpenLink href={OPEN_URL} target="_blank" rel="noopener" onClick={handleOpen}>
          Open ToDiagram
          <LuArrowRight size={17} strokeWidth={2.6} aria-hidden />
        </StyledOpenLink>
        <StyledStayButton type="button" onClick={handleDismiss}>
          Continue with JSON Crack
        </StyledStayButton>
        <StyledPrivacyLink
          href="https://todiagram.com/legal/privacy?utm_source=jsoncrack&utm_medium=promotion_modal"
          target="_blank"
          rel="noopener noreferrer"
        >
          Privacy Policy
        </StyledPrivacyLink>
      </StyledCard>
    </Modal>
  );
};
