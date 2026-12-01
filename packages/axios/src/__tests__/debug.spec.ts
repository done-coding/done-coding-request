import { test } from "vitest";
import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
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
    const request = createRequest<typeof body>({
      basePath: "https://debug.test",
      timeout: 1000,
      axios,
      instanceCreateConfig: {
        // 替换传输层，记录交给 axios 发送的最终配置
        adapter: async (config: InternalAxiosRequestConfig) => {
          transportConfig = { ...config };
          return {
            data: body,
            status: 200,
            statusText: "OK",
            headers: {},
            config,
          };
        },
      },
      getBusinessCode: (res) => res.data.code,
      getBusinessMsg: (res) => res.data.message,
      getBusinessData: (res) => res.data.data,
    });
    await request({ url: "/resource", method: "GET" }, debug);
    return { transportConfig };
  },
  DebugStageEnum.NETWORK_SUCCESS,
);
