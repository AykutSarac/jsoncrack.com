import React from "react";
import { Box } from "@mantine/core";
import styled from "styled-components";
import { JSONCrack } from "jsoncrack-react";
import type { JSONCrackRef, NodeData } from "jsoncrack-react";
import { SUPPORTED_LIMIT } from "../../../../constants/graph";
import { isGraphPaused } from "../../../../lib/utils/editorError";
import useConfig from "../../../../store/useConfig";
import useFile from "../../../../store/useFile";
import useJson from "../../../../store/useJson";
import { useModal } from "../../../../store/useModal";
import { GraphPausedBanner } from "./GraphPausedBanner";
import { NotSupported } from "./NotSupported";
import { OpenInToDiagram } from "./OpenInToDiagram";
import { SecureInfo } from "./SecureInfo";
import { Toolbar } from "./Toolbar";
import useGraph from "./stores/useGraph";

const StyledEditorWrapper = styled.div<{ $widget: boolean; $paused: boolean }>`
  width: 100%;
  height: 100%;
  opacity: ${({ $paused }) => ($paused ? 0.45 : 1)};
  filter: ${({ $paused }) => ($paused ? "grayscale(0.35)" : "none")};
  transition:
    opacity 160ms ease,
    filter 160ms ease;

  .jsoncrack-space {
    cursor: url("/assets/cursor.svg"), auto;
  }

  .jsoncrack-space:active {
    cursor: grabbing;
  }

  .jsoncrack-space rect {
    rx: 5;
    ry: 5;
    stroke-width: 1;
    filter: drop-shadow(
      2px 2px 0
        ${({ theme }) =>
          theme.BACKGROUND_SECONDARY === "#f2f3f5"
            ? "rgba(15, 23, 42, 0.25)"
            : "rgba(0, 0, 0, 0.6)"}
    );
  }

  .jsoncrack-space path {
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

interface GraphProps {
  isWidget?: boolean;
}

export const GraphView = ({ isWidget = false }: GraphProps) => {
  const setViewPort = useGraph(state => state.setViewPort);
  const setJsonCrackRef = useGraph(state => state.setJsonCrackRef);
  const direction = useGraph(state => state.direction);
  const setSelectedNode = useGraph(state => state.setSelectedNode);
  const setCollapsedCount = useGraph(state => state.setCollapsedCount);
  const gesturesEnabled = useConfig(state => state.gesturesEnabled);
  const rulersEnabled = useConfig(state => state.rulersEnabled);
  const darkmodeEnabled = useConfig(state => state.darkmodeEnabled);
  const json = useJson(state => state.json);
  const editorError = useFile(state => state.editorError);
  const graphPaused = isGraphPaused(editorError);
  const setVisible = useModal(state => state.setVisible);
  const jsonCrackRef = React.useRef<JSONCrackRef>(null);

  React.useEffect(() => {
    setJsonCrackRef(jsonCrackRef);
  }, [setJsonCrackRef]);

  const handleCollapseChange = React.useCallback(
    (paths: string[]) => setCollapsedCount(paths.length),
    [setCollapsedCount]
  );

  const blurOnClick = React.useCallback(() => {
    if ("activeElement" in document) {
      (document.activeElement as HTMLElement | null)?.blur();
    }
  }, []);

  const handleNodeClick = React.useCallback(
    (node: NodeData) => {
      setSelectedNode(node);
      setVisible("NodeModal", true);
    },
    [setSelectedNode, setVisible]
  );

  const maxVisibleNodes = Number.isFinite(SUPPORTED_LIMIT) ? SUPPORTED_LIMIT : 1500;

  return (
    <Box pos="relative" h="100%" w="100%">
      {!isWidget && <SecureInfo />}
      {!isWidget && <OpenInToDiagram />}
      {!isWidget && <Toolbar />}
      <GraphPausedBanner editorError={editorError} />
      <StyledEditorWrapper
        $widget={isWidget}
        $paused={graphPaused}
        onContextMenu={event => event.preventDefault()}
        onClick={blurOnClick}
      >
        <JSONCrack
          ref={jsonCrackRef}
          key={[direction, gesturesEnabled, rulersEnabled].join("-")}
          json={json}
          theme={darkmodeEnabled ? "dark" : "light"}
          layoutDirection={direction}
          showControls={false}
          showGrid={rulersEnabled}
          trackpadZoom={gesturesEnabled}
          maxRenderableNodes={maxVisibleNodes}
          centerOnLayout
          onViewportCreate={setViewPort}
          onNodeClick={handleNodeClick}
          onCollapseChange={handleCollapseChange}
          renderNodeLimitExceeded={() => <NotSupported />}
        />
      </StyledEditorWrapper>
    </Box>
  );
};
