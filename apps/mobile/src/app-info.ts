import {
  ALL_CURATED_RECIPES,
  CURATED_CATALOG_ENTRIES,
  SURVIVAL_KNOWLEDGE_GUIDES,
} from '@app-sinhton/core';
import appConfig from '../app.json';

export const APP_VERSION: string = appConfig.expo.version;

const approvedCount = CURATED_CATALOG_ENTRIES.filter(
  (e) => e.status === 'approved' && !e.isQuarantined,
).length;

export const CONTENT_SUMMARY_VI = `${approvedCount} mục từ điển, ${ALL_CURATED_RECIPES.length} công thức, ${SURVIVAL_KNOWLEDGE_GUIDES.length} bài cẩm nang`;
