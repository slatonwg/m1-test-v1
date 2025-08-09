import { z } from 'zod';

// Weekly Recap Schemas
export const PrimaryMarketDataSchema = z.object({
  supply: z.object({
    weeklyIssuance: z.number(),
    weeklyIssuanceChange: z.number(),
    ytdIssuance: z.number(),
    ytdIssuanceChange: z.number(),
  }),
  spreads: z.object({
    igIndex: z.number(),
    igIndexChange: z.number(),
    hvIndex: z.number(),
    hvIndexChange: z.number(),
  }),
  outlook: z.string(),
  sentiment: z.string(),
});

export const NotableIssuanceSchema = z.object({
  issuer: z.string(),
  size: z.number(),
  ticker: z.string(),
  sector: z.string(),
  rating: z.string(),
  pricing: z.string(),
  useOfProceeds: z.string(),
  commentary: z.array(z.string()),
});

export const SecondaryMarketDataSchema = z.object({
  fundFlows: z.object({
    igFlows: z.number(),
    hvFlows: z.number(),
    weeklyChange: z.number(),
  }),
  tradingVolumes: z.object({
    igVolume: z.number(),
    hvVolume: z.number(),
    volumeChange: z.number(),
  }),
});

export const MarketCommentarySchema = z.object({
  usMacro: z.array(z.string()),
  ratesOutlook: z.array(z.string()),
  sentimentStrategy: z.array(z.string()),
  globalContext: z.array(z.string()),
});

export const WeeklyRecapSchema = z.object({
  id: z.string(),
  reportType: z.enum(['IG', 'LevFin']),
  title: z.string(),
  weekEnding: z.string(),
  generatedAt: z.string(),
  primaryMarketData: PrimaryMarketDataSchema,
  notableIssuances: z.array(NotableIssuanceSchema),
  secondaryMarketData: SecondaryMarketDataSchema,
  marketCommentary: MarketCommentarySchema,
  keyTakeaways: z.array(z.string()),
  nextWeekOutlook: z.string(),
});

export const RecapGenerationRequestSchema = z.object({
  reportType: z.enum(['IG', 'LevFin']),
  weekEnding: z.string().optional(),
  includeCustomData: z.boolean().default(false),
  customTheme: z.string().optional(),
});

export const RecapExportRequestSchema = z.object({
  recapId: z.string(),
  format: z.enum(['markdown', 'pdf', 'html', 'email']),
  includeCharts: z.boolean().default(true),
});

// Types
export type PrimaryMarketData = z.infer<typeof PrimaryMarketDataSchema>;
export type NotableIssuance = z.infer<typeof NotableIssuanceSchema>;
export type SecondaryMarketData = z.infer<typeof SecondaryMarketDataSchema>;
export type MarketCommentary = z.infer<typeof MarketCommentarySchema>;
export type WeeklyRecap = z.infer<typeof WeeklyRecapSchema>;
export type RecapGenerationRequest = z.infer<typeof RecapGenerationRequestSchema>;
export type RecapExportRequest = z.infer<typeof RecapExportRequestSchema>;