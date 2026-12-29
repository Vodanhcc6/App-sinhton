declare module 'jpeg-js' {
  export interface JpegImageData {
    width: number;
    height: number;
    data: Uint8Array;
  }

  export function decode(
    jpegData: Uint8Array,
    opts?: {
      useTArray?: boolean;
      colorTransform?: boolean;
      formatAsRGBA?: boolean;
      tolerantDecoding?: boolean;
      maxResolutionInMP?: number;
      maxMemoryUsageInMB?: number;
    },
  ): JpegImageData;
}
