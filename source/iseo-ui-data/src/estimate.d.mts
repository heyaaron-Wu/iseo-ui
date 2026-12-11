/** Estimate ideal transfer time; not a measurement of actual network speed. */
export interface EstimateInput { requests: number; bytes: number; rateMbps: number; }
export interface EstimateResult { readonly seconds: number; readonly totalBytes: number; }
export declare function estimatePayload(input: EstimateInput): EstimateResult;
export declare function mountPayloadEstimator(form: HTMLFormElement, output: HTMLElement, options?: { locale?: string }): {
  dispose(): void;
  refresh(): EstimateResult | null;
};
