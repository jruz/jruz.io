declare module "glslify" {
  type CompileOptions = {
    basedir?: string;
  };
  export function compile(src: string, options?: CompileOptions): string;
}
