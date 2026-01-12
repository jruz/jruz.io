declare module "glslify" {
  interface CompileOptions {
    basedir?: string;
  }
  export function compile(src: string, options?: CompileOptions): string;
}
