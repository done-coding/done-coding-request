import assert from "node:assert/strict";

/** 一次请求的观察结果：传给底层请求库的配置 */
export interface DebugRun {
  transportConfig: Record<string, unknown>;
}

/** 记录 console 各级别的调用，结束后恢复原方法 */
const captureConsole = async <T>(fn: () => Promise<T>) => {
  const levels = ["log", "warn", "error"] as const;
  const origin = levels.map((level) => console[level]);
  const calls: unknown[][] = [];
  levels.forEach((level) => {
    console[level] = (...args: unknown[]) => {
      calls.push(args);
    };
  });
  try {
    const result = await fn();
    return { result, calls };
  } finally {
    levels.forEach((level, index) => {
      console[level] = origin[index];
    });
  }
};

// 同一调试验收矩阵通过三个适配器各自的传输边界运行。
export const debugContract = (
  test: (name: string, fn: () => Promise<void>) => unknown,
  run: (debug: boolean) => Promise<DebugRun>,
  /** 适配器内打印的网络成功阶段名，取自公开入口的 DebugStageEnum */
  networkSuccessStage: string,
) => {
  test("开启调试时打印网络阶段日志", async () => {
    const { calls } = await captureConsole(() => run(true));
    assert.ok(
      calls.some(([stage]) => stage === networkSuccessStage),
      `未打印网络阶段日志，实际阶段：${JSON.stringify(
        calls.map(([stage]) => stage),
      )}`,
    );
  });

  test("未开启调试时不打印网络阶段日志", async () => {
    const { calls } = await captureConsole(() => run(false));
    assert.ok(!calls.some(([stage]) => stage === networkSuccessStage));
  });

  for (const debug of [true, false]) {
    test(`调试开关（${debug}）不出现在传给底层请求库的配置里`, async () => {
      const {
        result: { transportConfig },
      } = await captureConsole(() => run(debug));
      assert.equal("debug" in transportConfig, false);
      assert.equal("DEBUG" in transportConfig, false);
    });
  }
};
