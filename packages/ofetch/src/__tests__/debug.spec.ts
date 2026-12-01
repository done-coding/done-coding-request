import { test } from "vitest";
import type { $Fetch } from "ofetch";
import { createRequest, DebugStageEnum } from "../index";
import { debugContract } from "../../../../tests/debug-contract";

const body: { code: number; message: string; data: any } = {
  code: 200,
  message: "ok",
  data: 1,
};

debugContract(
  test,
  async (debug) => {
    let transportConfig: Record<string, unknown> = {};
    // 替换传输层，记录交给 ofetch 发送的最终选项
    const Fetch = {
      create: () => ({
        raw: async (_url: string, options: Record<string, unknown>) => {
          transportConfig = { ...options };
          return {
            _data: body,
            status: 200,
            statusText: "OK",
            headers: new Headers(),
          };
        },
      }),
    } as unknown as $Fetch;
    const request = createRequest<typeof body>({
      basePath: "https://debug.test",
      timeout: 1000,
      Fetch,
      getBusinessCode: (res) => res.code,
      getBusinessMsg: (res) => res.message,
      getBusinessData: (res) => res.data,
    });
    await request({ url: "/resource", method: "GET" }, debug);
    return { transportConfig };
  },
  DebugStageEnum.NETWORK_SUCCESS,
);
