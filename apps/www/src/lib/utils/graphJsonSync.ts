import debounce from "lodash.debounce";
import useJson from "../../store/useJson";

const debouncedUpdateJson = debounce((value: unknown) => {
  useJson.getState().setJson(JSON.stringify(value, null, 2));
}, 400);

export function scheduleGraphJsonUpdate(value: unknown) {
  debouncedUpdateJson(value);
}

export function cancelPendingGraphJsonUpdate() {
  debouncedUpdateJson.cancel();
}

/** @internal Test helper */
export function flushPendingGraphJsonUpdate() {
  debouncedUpdateJson.flush();
}
