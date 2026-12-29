import {
  EMERGENCY_NUMBER,
  SAFETY_THRESHOLDS,
  type CatalogRepository,
  type VisionRecognitionPort,
} from '@app-sinhton/core';

/**
 * Placeholder entry point for `@app-sinhton/mobile`.
 * Expo Router screens and native adapters will be scaffolded in the implementation PR.
 */
export interface MobileAppDependencies {
  catalogRepository: CatalogRepository;
  visionAdapter: VisionRecognitionPort;
}

export const APP_IDENTITY = {
  name: 'App-sinhton',
  subtitleVi: 'Cẩm nang nhận diện và chế tạo thực địa',
  phase: 'phase_1_online_demo',
  emergencyNumber: EMERGENCY_NUMBER,
  foodSpiceConfidenceMin: SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN,
} as const;

export const PRIMARY_TAB_KEYS = [
  'scan',
  'recipes',
  'inventory',
  'map',
  'encyclopedia',
] as const;

export const ACADEMIC_DISCLAIMER_VI =
  'Nội dung phục vụ mục đích học thuật (đồ án môn học), không thay thế chuyên gia hoặc dịch vụ cứu hộ. Không bao giờ kết luận an toàn chỉ từ 1 lần quét. Trong tình huống khẩn cấp, hãy gọi 112.';

export * from './features/recipes';
