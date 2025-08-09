// Feature flags configuration
export interface FeatureFlags {
  workflows: boolean;
  repurchase: boolean;
  research: boolean;
  commandPalette: boolean;
  aiCopilot: boolean;
  riskControls: boolean;
}

// Default feature flags - can be overridden by environment variables
const defaultFlags: FeatureFlags = {
  workflows: false,
  repurchase: false,
  research: false,
  commandPalette: true,
  aiCopilot: true,
  riskControls: true,
};

// Parse environment variables for feature flags
function parseFeatureFlags(): FeatureFlags {
  if (typeof window !== 'undefined') {
    // Client-side: use default flags or those set by server
    return (window as any).__FEATURE_FLAGS__ || defaultFlags;
  }

  // Server-side: parse from environment
  return {
    workflows: process.env.NEXT_PUBLIC_FEATURE_WORKFLOWS === 'true',
    repurchase: process.env.NEXT_PUBLIC_FEATURE_REPURCHASE === 'true',
    research: process.env.NEXT_PUBLIC_FEATURE_RESEARCH === 'true',
    commandPalette: process.env.NEXT_PUBLIC_FEATURE_COMMAND_PALETTE !== 'false',
    aiCopilot: process.env.NEXT_PUBLIC_FEATURE_AI_COPILOT !== 'false',
    riskControls: process.env.NEXT_PUBLIC_FEATURE_RISK_CONTROLS !== 'false',
  };
}

export const featureFlags = parseFeatureFlags();

export function useFeatureFlag(flag: keyof FeatureFlags): boolean {
  return featureFlags[flag];
}

// Helper to check if a feature is enabled
export function isFeatureEnabled(flag: keyof FeatureFlags): boolean {
  return featureFlags[flag];
}

// Set feature flags on client (for development/testing)
export function setFeatureFlags(flags: Partial<FeatureFlags>) {
  if (typeof window !== 'undefined') {
    (window as any).__FEATURE_FLAGS__ = {
      ...featureFlags,
      ...flags,
    };
  }
}