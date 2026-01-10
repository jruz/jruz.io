import { dirname } from "node:path";
import { compile } from "glslify";

const SHADER_REGEX = /\.(vert|frag|glsl)$/;

export default function glslifyPlugin() {
  return {
    name: "vite-plugin-glslify",
    transform(code, id) {
      if (!SHADER_REGEX.test(id)) {
        return null;
      }
      const compiled = compile(code, { basedir: dirname(id) });
      return { code: `export default ${JSON.stringify(compiled)};` };
    },
  };
}
