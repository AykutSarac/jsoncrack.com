import React from "react";
import { Button, Text } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import styled from "styled-components";
import {
  type EditorError,
  graphPausedBannerMessage,
  isGraphPaused,
} from "../../../../lib/utils/editorError";
import useMonacoEditor from "../../../../store/useMonacoEditor";

const PausedOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 16px;
  pointer-events: none;
  background: ${({ theme }) =>
    theme.BACKGROUND_SECONDARY === "#f2f3f5"
      ? "rgba(248, 250, 252, 0.55)"
      : "rgba(15, 23, 42, 0.55)"};
`;

const PausedCard = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  max-width: min(560px, 100%);
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.BACKGROUND_MODIFIER_ACCENT};
  background: ${({ theme }) => theme.TOOLBAR_BG};
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  pointer-events: auto;
`;

type GraphPausedBannerProps = {
  editorError: EditorError | null;
};

export const GraphPausedBanner = ({ editorError }: GraphPausedBannerProps) => {
  const revealLine = useMonacoEditor(state => state.revealLine);
  const [debouncedError] = useDebouncedValue(editorError, 400);

  if (!isGraphPaused(debouncedError) || !debouncedError) return null;

  const handleGoToLine = () => {
    if (debouncedError.line) revealLine(debouncedError.line);
  };

  return (
    <PausedOverlay aria-live="polite">
      <PausedCard>
        <Text size="sm" fw={500} style={{ flex: "1 1 220px" }}>
          {graphPausedBannerMessage(debouncedError)}
        </Text>
        {debouncedError.line ? (
          <Button size="compact-sm" variant="light" onClick={handleGoToLine}>
            Go to line {debouncedError.line}
          </Button>
        ) : null}
      </PausedCard>
    </PausedOverlay>
  );
};
