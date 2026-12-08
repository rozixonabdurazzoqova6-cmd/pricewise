/**
 * PRICEWISE Data & Integration Adapter
 *
 * Cleanly separates the working local demonstration data layer (localStorage +
 * CSV import/export + deterministic local analytics) from production backend
 * integrations (Supabase Postgres/Auth, external AI LLM APIs, and Webhook feeds).
 */

import { IntegrationConfig } from '../types';

const STORAGE_PREFIX = 'pricewise_v2_';

export interface PersistedStateSnapshot {
  version: number;
  savedAt: string;
  data: Record<string, unknown>;
}

export const localStoreAdapter = {
  load<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  save<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch {
      // Ignore quota errors in constrained environments
    }
  },

  clearAll(): void {
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith(STORAGE_PREFIX))
        .forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // Ignore
    }
  },
};

export function getIntegrationStatus(config: IntegrationConfig) {
  return {
    databaseMode: config.supabaseUrl && config.supabaseAnonKeyConfigured ? 'Supabase Ready' : 'Local Demo Store',
    aiMode:
      config.aiProvider !== 'demo-local' && config.aiEndpointConfigured
        ? `${config.aiProvider === 'gemini-ready' ? 'Gemini' : 'OpenAI'} API Ready`
        : 'Demo Intelligence Engine (Local Data)',
    competitorFeedMode:
      config.autoSyncMode === 'webhook-ready' ? 'Manual + CSV + Webhook Ready' : 'Manual Entry & CSV Import',
  };
}
