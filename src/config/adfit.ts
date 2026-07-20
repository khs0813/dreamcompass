export type AdFitPlacement =
  | 'home.afterSearch'
  | 'home.betweenSections'
  | 'directory.afterSearch'
  | 'directory.mid'
  | 'directory.lower'
  | 'category.mid'
  | 'detail.afterSummary'
  | 'detail.afterScenarios'
  | 'detail.afterFaq'
  | 'detail.side';

export type AdFitPageType = 'home' | 'directory' | 'category' | 'detail';

type AdFitFeatureFlag = 'detailThird' | 'desktopSideRail';
type AdFitEnv = Record<string, string | boolean | undefined>;

interface AdFitUnitDefinition {
  envKey: string;
  width: number;
  height: number;
}

interface AdFitPlacementDefinition {
  pageType: AdFitPageType;
  mobile?: AdFitUnitDefinition;
  desktop?: AdFitUnitDefinition;
  requiredFlag?: AdFitFeatureFlag;
}

export interface AdFitResolvedUnit extends AdFitUnitDefinition {
  unit: string;
}

export interface AdFitSlotData {
  placement: AdFitPlacement;
  pageType: AdFitPageType;
  mobile?: AdFitResolvedUnit;
  desktop?: AdFitResolvedUnit;
  enabled: boolean;
  isSideRail: boolean;
  isSideRailReplaceable: boolean;
}

export const adFitPlacements: Record<AdFitPlacement, AdFitPlacementDefinition> = {
  'home.afterSearch': {
    pageType: 'home',
    mobile: { envKey: 'PUBLIC_ADFIT_HOME_AFTER_SEARCH_M_320X100', width: 320, height: 100 },
    desktop: { envKey: 'PUBLIC_ADFIT_HOME_AFTER_SEARCH_D_728X90', width: 728, height: 90 }
  },
  'home.betweenSections': {
    pageType: 'home',
    mobile: { envKey: 'PUBLIC_ADFIT_HOME_BETWEEN_SECTIONS_M_300X250', width: 300, height: 250 },
    desktop: { envKey: 'PUBLIC_ADFIT_HOME_BETWEEN_SECTIONS_D_728X90', width: 728, height: 90 }
  },
  'directory.afterSearch': {
    pageType: 'directory',
    mobile: { envKey: 'PUBLIC_ADFIT_DIRECTORY_AFTER_SEARCH_M_320X100', width: 320, height: 100 },
    desktop: { envKey: 'PUBLIC_ADFIT_DIRECTORY_AFTER_SEARCH_D_728X90', width: 728, height: 90 }
  },
  'directory.mid': {
    pageType: 'directory',
    mobile: { envKey: 'PUBLIC_ADFIT_DIRECTORY_MID_M_300X250', width: 300, height: 250 },
    desktop: { envKey: 'PUBLIC_ADFIT_DIRECTORY_MID_D_300X250', width: 300, height: 250 }
  },
  'directory.lower': {
    pageType: 'directory',
    mobile: { envKey: 'PUBLIC_ADFIT_DIRECTORY_LOWER_M_320X100', width: 320, height: 100 },
    desktop: { envKey: 'PUBLIC_ADFIT_DIRECTORY_LOWER_D_728X90', width: 728, height: 90 }
  },
  'category.mid': {
    pageType: 'category',
    mobile: { envKey: 'PUBLIC_ADFIT_CATEGORY_MID_M_300X250', width: 300, height: 250 },
    desktop: { envKey: 'PUBLIC_ADFIT_CATEGORY_MID_D_728X90', width: 728, height: 90 }
  },
  'detail.afterSummary': {
    pageType: 'detail',
    mobile: { envKey: 'PUBLIC_ADFIT_DETAIL_AFTER_SUMMARY_M_320X100', width: 320, height: 100 },
    desktop: { envKey: 'PUBLIC_ADFIT_DETAIL_AFTER_SUMMARY_D_728X90', width: 728, height: 90 }
  },
  'detail.afterScenarios': {
    pageType: 'detail',
    mobile: { envKey: 'PUBLIC_ADFIT_DETAIL_AFTER_SCENARIOS_M_300X250', width: 300, height: 250 },
    desktop: { envKey: 'PUBLIC_ADFIT_DETAIL_AFTER_SCENARIOS_D_300X250', width: 300, height: 250 }
  },
  'detail.afterFaq': {
    pageType: 'detail',
    requiredFlag: 'detailThird',
    mobile: { envKey: 'PUBLIC_ADFIT_DETAIL_AFTER_FAQ_M_320X100', width: 320, height: 100 },
    desktop: { envKey: 'PUBLIC_ADFIT_DETAIL_AFTER_FAQ_D_728X90', width: 728, height: 90 }
  },
  'detail.side': {
    pageType: 'detail',
    requiredFlag: 'desktopSideRail',
    desktop: { envKey: 'PUBLIC_ADFIT_DETAIL_SIDE_D_160X600', width: 160, height: 600 }
  }
};

const env = import.meta.env as unknown as AdFitEnv;
const warnedMissing = new Set<string>();
const defaultAllowedHosts = ['dreamsignal.co.kr', 'www.dreamsignal.co.kr'];

const envString = (key: string) => {
  const value = env[key];
  return typeof value === 'string' ? value.trim() : '';
};

const envBoolean = (key: string) => envString(key).toLowerCase() === 'true';

const envList = (key: string, fallback: string[]) => {
  const value = envString(key);
  if (!value) return fallback;
  return value
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
};

const isPlaceholderUnit = (value: string) => !value || /replace|example|your-|dummy/i.test(value);

const resolveUnit = (definition?: AdFitUnitDefinition): AdFitResolvedUnit | undefined => {
  if (!definition) return undefined;
  const unit = envString(definition.envKey);
  if (isPlaceholderUnit(unit)) return undefined;
  return { ...definition, unit };
};

export const getAdFitRuntimeConfig = () => ({
  enabled: envBoolean('PUBLIC_ADFIT_ENABLED'),
  allowedHosts: envList('PUBLIC_ADFIT_ALLOWED_HOSTS', defaultAllowedHosts),
  detailThirdEnabled: envBoolean('PUBLIC_ADFIT_DETAIL_THIRD_ENABLED'),
  desktopSideRailEnabled: envBoolean('PUBLIC_ADFIT_DESKTOP_SIDE_RAIL_ENABLED'),
  dev: Boolean(env.DEV)
});

export const getAdFitClientConfig = () => {
  const config = getAdFitRuntimeConfig();
  return {
    enabled: config.enabled,
    allowedHosts: config.allowedHosts,
    detailThirdEnabled: config.detailThirdEnabled,
    desktopSideRailEnabled: config.desktopSideRailEnabled,
    dev: config.dev
  };
};

const isFeatureEnabled = (flag: AdFitFeatureFlag | undefined) => {
  const config = getAdFitRuntimeConfig();
  if (!flag) return true;
  if (flag === 'detailThird') return config.detailThirdEnabled;
  if (flag === 'desktopSideRail') return config.desktopSideRailEnabled;
  return false;
};

export const getAdFitEnvKeys = () => [
  'PUBLIC_ADFIT_ENABLED',
  'PUBLIC_ADFIT_ALLOWED_HOSTS',
  'PUBLIC_ADFIT_DETAIL_THIRD_ENABLED',
  'PUBLIC_ADFIT_DESKTOP_SIDE_RAIL_ENABLED',
  ...Object.values(adFitPlacements).flatMap((placement) => [
    placement.mobile?.envKey,
    placement.desktop?.envKey
  ]).filter((key): key is string => Boolean(key))
];

export const getAdFitSlotData = (placement: AdFitPlacement): AdFitSlotData | undefined => {
  const definition = adFitPlacements[placement];
  if (!definition) return undefined;

  const runtime = getAdFitRuntimeConfig();
  const mobile = resolveUnit(definition.mobile);
  const desktop = resolveUnit(definition.desktop);
  const missingKeys = [
    definition.mobile && !mobile ? definition.mobile.envKey : undefined,
    definition.desktop && !desktop ? definition.desktop.envKey : undefined
  ].filter((key): key is string => Boolean(key));
  const featureEnabled = isFeatureEnabled(definition.requiredFlag);
  const enabled = runtime.enabled && featureEnabled && missingKeys.length === 0;

  if (runtime.enabled && runtime.dev && featureEnabled && missingKeys.length > 0) {
    const warningKey = `${placement}:${missingKeys.join(',')}`;
    if (!warnedMissing.has(warningKey)) {
      warnedMissing.add(warningKey);
      console.warn(`[AdFit] ${placement} missing ${missingKeys.join(', ')}`);
    }
  }

  return {
    placement,
    pageType: definition.pageType,
    mobile,
    desktop,
    enabled,
    isSideRail: placement === 'detail.side',
    isSideRailReplaceable: placement === 'detail.afterScenarios' && Boolean(getAdFitSlotData('detail.side')?.enabled)
  };
};
