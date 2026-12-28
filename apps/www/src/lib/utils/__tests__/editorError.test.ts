import { describe, expect, it } from "vitest";
import {
  editorErrorFromMarker,
  editorErrorFromThrown,
  editorErrorLabel,
  graphPausedBannerMessage,
  isGraphPaused,
} from "../editorError";

describe("editorError helpers", () => {
  it("treats editor errors as a paused graph", () => {
    expect(isGraphPaused(null)).toBe(false);
    expect(isGraphPaused({ message: "Expected comma", line: 5, column: 7 })).toBe(true);
  });

  it("formats status labels and banner copy", () => {
    const err = { message: "Expected comma", line: 5, column: 7 };
    expect(editorErrorLabel(err)).toBe("Error on line 5");
    expect(graphPausedBannerMessage(err)).toBe(
      "Graph paused at your last valid JSON. Line 5, column 7: Expected comma"
    );
  });

  it("parses line numbers from Monaco markers", () => {
    expect(
      editorErrorFromMarker({
        message: "Expected comma",
        startLineNumber: 5,
        startColumn: 7,
      })
    ).toEqual({ message: "Expected comma", line: 5, column: 7 });
  });

  it("parses line numbers from thrown JSON errors", () => {
    expect(editorErrorFromThrown(new SyntaxError("Expected ',' at line 5 column 7"))).toEqual({
      message: "Expected ',' at line 5 column 7",
      line: 5,
      column: 7,
    });
  });
});
