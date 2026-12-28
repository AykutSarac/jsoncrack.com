import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useJson from "../../../store/useJson";
import { cancelPendingGraphJsonUpdate, scheduleGraphJsonUpdate } from "../graphJsonSync";

describe("graphJsonSync", () => {
  beforeEach(() => {
    useJson.setState({ json: "{}", loading: false });
  });

  afterEach(() => {
    cancelPendingGraphJsonUpdate();
    vi.useRealTimers();
  });

  it("does not flush a cancelled debounced update", () => {
    vi.useFakeTimers();
    const setJsonSpy = vi.spyOn(useJson.getState(), "setJson");

    scheduleGraphJsonUpdate({ name: "Apple" });
    cancelPendingGraphJsonUpdate();
    vi.advanceTimersByTime(500);

    expect(setJsonSpy).not.toHaveBeenCalled();
  });
});
