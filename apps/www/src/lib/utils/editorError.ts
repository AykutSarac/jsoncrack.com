export type EditorError = {
  message: string;
  line: number | null;
  column: number | null;
};

export const isGraphPaused = (editorError: EditorError | null | undefined): boolean =>
  Boolean(editorError?.message);

export function editorErrorLabel(editorError: EditorError | null | undefined): string {
  if (!editorError?.message) return "Valid";
  if (editorError.line) return `Error on line ${editorError.line}`;
  return "Invalid";
}

export function graphPausedBannerMessage(editorError: EditorError): string {
  const location =
    editorError.line !== null
      ? `Line ${editorError.line}${
          editorError.column !== null ? `, column ${editorError.column}` : ""
        }`
      : null;
  const detail = location ? `${location}: ${editorError.message}` : editorError.message;
  return `Graph paused at your last valid JSON. ${detail}`;
}

/** Best-effort line/column from thrown parse errors (e.g. JSON.parse). */
export function editorErrorFromThrown(error: unknown): EditorError {
  const err = error as {
    message?: string;
    mark?: { line?: number; column?: number; snippet?: string };
  };
  if (err?.mark?.snippet) {
    return {
      message: err.mark.snippet.trim(),
      line: err.mark.line ?? null,
      column: err.mark.column ?? null,
    };
  }

  const message = err?.message ?? "Invalid JSON";
  const lineColumn = /line (\d+)(?: column (\d+))?/i.exec(message);
  return {
    message,
    line: lineColumn ? Number(lineColumn[1]) : null,
    column: lineColumn?.[2] ? Number(lineColumn[2]) : null,
  };
}

export function editorErrorFromMarker(marker: {
  message: string;
  startLineNumber: number;
  startColumn: number;
}): EditorError {
  return {
    message: marker.message,
    line: marker.startLineNumber,
    column: marker.startColumn,
  };
}
