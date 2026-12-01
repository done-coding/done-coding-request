import { test, afterEach, vi } from "vitest";
import { createRequest, DebugStageEnum } from "../index";
import { debugContract } from "../../../../tests/debug-contract";

afterEach(() => {
  vi.unstubAllGlobals();
});

const body: { code: number; message: string; data: any } = {
  code: 200,
  message: "ok",
  data: 1,
};

debugContract(
  test,
  async (debug) => {
    let transportConfig: Record<string, unknown> = {};
    // 替换 uni.request，记录交给它的最终选项
    vi.stubGlobal("uni", {
      request: (options: UniNamespace.RequestOptions) => {
        transportConfig = { ...options };
        options.success?.({
          statusCode: 200,
          data: body,
          header: {},
          cookies: [],
          errMsg: "request:ok",
        });
      },
    });
    const request = createRequest<typeof body>({
      basePath: "https://debug.test",
      timeout: 1000,
      getBusinessCode: (res) => res.data.code,
      getBusinessMsg: (res) => res.data.message,
      getBusinessData: (res) => res.data.data,
    });
    await request({ url: "/resource", method: "GET" }, debug);
    return { transportConfig };
  },
  DebugStageEnum.NETWORK_SUCCESS,
);
