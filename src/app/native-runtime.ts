export const NATIVE_RUNTIME = {
  2: { name: "C++", prefix: "/runtime/cpp/0.3.0/", script: "cpp.worker.js" },
  3: { name: "Java", prefix: "/runtime/java/0.1.0/", script: "java.worker.js" },
} as const;
export type NativeLanguage = keyof typeof NATIVE_RUNTIME;
