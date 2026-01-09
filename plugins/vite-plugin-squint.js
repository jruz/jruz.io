import { compileString } from "squint-cljs";

export default function squint() {
  return {
    name: "vite-squint",
    transform(code, id) {
      if (!id.endsWith(".cljs")) {
        return null;
      }

      const result = compileString(code);

      return {
        code: result,
        map: null,
      };
    },
  };
}
