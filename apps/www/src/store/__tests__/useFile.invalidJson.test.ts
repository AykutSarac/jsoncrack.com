import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as graphJsonSync from "../../lib/utils/graphJsonSync";
import { contentToJson } from "../../lib/utils/jsonAdapter";
import useFile from "../useFile";
import useJson from "../useJson";

vi.mock("../../lib/utils/jsonAdapter", () => ({
  contentToJson: vi.fn(),
  jsonToContent: vi.fn(),
}));

vi.mock("../useConfig", () => ({
  default: {
    getState: () => ({ liveTransformEnabled: true }),
  },
}));

vi.mock("../../lib/utils/helpers", () => ({
  isIframe: () => false,
}));

describe("useFile graph sync when JSON is invalid", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useFile.setState({ contents: "{}", editorError: null, hasChanges: false });
    useJson.setState({ json: '{"seed":true}', loading: false });
    vi.stubGlobal("sessionStorage", {
      setItem: vi.fn(),
      getItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.stubGlobal("window", { location: { href: "http://localhost/editor" } });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("cancels pending graph updates when JSON becomes invalid", async () => {
    const cancelSpy = vi.spyOn(graphJsonSync, "cancelPendingGraphJsonUpdate");

    vi.mocked(contentToJson).mockResolvedValueOnce({ name: "Apple" });
    await useFile.getState().setContents({ contents: '{"name":"Apple"}' });

    vi.mocked(contentToJson).mockRejectedValueOnce(new SyntaxError("Expected ','"));
    await useFile.getState().setContents({ contents: '{"name":"Mango"' });

    expect(cancelSpy).toHaveBeenCalled();
    expect(useFile.getState().editorError?.message).toContain("Expected");
  });

  it("does not apply a stale debounced graph update after a later invalid edit", async () => {
    vi.useFakeTimers();
    const setJsonSpy = vi.spyOn(useJson.getState(), "setJson");

    vi.mocked(contentToJson).mockResolvedValueOnce({ name: "Apple" });
    await useFile.getState().setContents({ contents: '{"name":"Apple"}' });

    vi.mocked(contentToJson).mockRejectedValueOnce(new SyntaxError("Expected ','"));
    await useFile.getState().setContents({ contents: '{"name":"Mango"' });

    vi.advanceTimersByTime(500);

    expect(setJsonSpy).not.toHaveBeenCalled();
    expect(useJson.getState().json).toBe('{"seed":true}');
  });
});
