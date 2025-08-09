import { 
  WeeklyRecap, 
  RecapGenerationRequest, 
  PrimaryMarketData, 
  NotableIssuance, 
  SecondaryMarketData, 
  MarketCommentary 
} from '../shared/recap-schema';

export class RecapGenerator {
  
  async generateWeeklyRecap(request: RecapGenerationRequest): Promise<WeeklyRecap> {
    const weekEnding = request.weekEnding || this.getCurrentWeekEnding();
    const reportType = request.reportType;
    
    // Generate theme-based title
    const title = this.generateTitle(reportType, request.customTheme);
    
    // Generate realistic market data
    const primaryMarketData = this.generatePrimaryMarketData(reportType);
    const notableIssuances = this.generateNotableIssuances(reportType);
    const secondaryMarketData = this.generateSecondaryMarketData(reportType);
    const marketCommentary = this.generateMarketCommentary(reportType);
    
    const recap: WeeklyRecap = {
      id: `recap-${reportType.toLowerCase()}-${Date.now()}`,
      reportType,
      title,
      weekEnding,
      generatedAt: new Date().toISOString(),
      primaryMarketData,
      notableIssuances,
      secondaryMarketData,
      marketCommentary,
      keyTakeaways: this.generateKeyTakeaways(reportType),
      nextWeekOutlook: this.generateNextWeekOutlook(reportType),
    };
    
    return recap;
  }
  
  private getCurrentWeekEnding(): string {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysToFriday = (5 - dayOfWeek + 7) % 7;
    const friday = new Date(today);
    friday.setDate(today.getDate() + daysToFriday);
    
    return friday.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }
  
  private generateTitle(reportType: 'IG' | 'LevFin', customTheme?: string): string {
    if (customTheme) {
      return customTheme;
    }
    
    const igThemes = [
      "Credit Markets Navigate Fed Pause Optimism",
      "IG Issuance Surges on Rate Stability Hopes", 
      "Credit Spreads Tighten on Economic Resilience",
      "Investment Grade Markets Eye Year-End Positioning",
      "Credit Quality Concerns Emerge Amid Cycle Peak"
    ];
    
    const levFinThemes = [
      "Leveraged Credit Shows Renewed Appetite",
      "High Yield Markets Digest Economic Data",
      "LevFin Issuance Picks Up Post-Holiday Lull",
      "Covenant-Lite Issuance Dominates Weekly Activity",
      "Private Credit Competition Intensifies"
    ];
    
    const themes = reportType === 'IG' ? igThemes : levFinThemes;
    return themes[Math.floor(Math.random() * themes.length)];
  }
  
  private generatePrimaryMarketData(reportType: 'IG' | 'LevFin'): PrimaryMarketData {
    if (reportType === 'IG') {
      return {
        supply: {
          weeklyIssuance: 42.5, // $42.5B
          weeklyIssuanceChange: 15.2,
          ytdIssuance: 1247.8,
          ytdIssuanceChange: -8.3,
        },
        spreads: {
          igIndex: 115, // bps
          igIndexChange: -3,
          hvIndex: 425,
          hvIndexChange: -8,
        },
        outlook: "Constructive issuance environment supported by stable rates and strong investor demand",
        sentiment: "Risk-on sentiment dominates with investors seeking yield pickup in quality names",
      };
    } else {
      return {
        supply: {
          weeklyIssuance: 18.7,
          weeklyIssuanceChange: 22.8,
          ytdIssuance: 423.2,
          ytdIssuanceChange: -12.4,
        },
        spreads: {
          igIndex: 115,
          igIndexChange: -3,
          hvIndex: 425,
          hvIndexChange: -8,
        },
        outlook: "Selective issuance activity with focus on refinancing and M&A-driven deals",
        sentiment: "Credit markets show resilience despite macro uncertainties and rising default concerns",
      };
    }
  }
  
  private generateNotableIssuances(reportType: 'IG' | 'LevFin'): NotableIssuance[] {
    if (reportType === 'IG') {
      return [
        {
          issuer: "Apple Inc.",
          size: 5.5,
          ticker: "AAPL",
          sector: "Technology",
          rating: "AA+",
          pricing: "T+55/65/75 across 5/10/30Y",
          useOfProceeds: "General corporate purposes and debt refinancing",
          commentary: [
            "Strong investor demand drove $25B+ in orders across the curve.",
            "Pricing came through initial guidance by 5-10bps on all tranches.",
            "Tech sector continues to benefit from flight-to-quality dynamics."
          ],
        },
        {
          issuer: "JPMorgan Chase & Co.",
          size: 3.0,
          ticker: "JPM",
          sector: "Financial Services",
          rating: "A+",
          pricing: "T+85/95 across 5/10Y",
          useOfProceeds: "General corporate purposes",
          commentary: [
            "Bank issuance remains selective with focus on tier-1 names.",
            "Strong reception reflects confidence in US banking sector fundamentals.",
            "Subordinated debt component well-received by insurance buyers."
          ],
        },
        {
          issuer: "Microsoft Corporation",
          size: 4.25,
          ticker: "MSFT",
          sector: "Technology",
          rating: "AAA",
          pricing: "T+35/45/55 across 3/7/20Y",
          useOfProceeds: "Share repurchase and dividend funding",
          commentary: [
            "Rare AAA-rated supply commands premium investor attention.",
            "AI narrative continues to support technology credit fundamentals.",
            "ESG-focused tranches see particularly strong institutional demand."
          ],
        }
      ];
    } else {
      return [
        {
          issuer: "Vista Equity Partners",
          size: 2.8,
          ticker: "VISTA",
          sector: "Private Equity",
          rating: "B+",
          pricing: "T+375/425 across 7/10Y",
          useOfProceeds: "Acquisition financing and refinancing",
          commentary: [
            "Private equity-backed issuance reflects continued M&A activity.",
            "Covenant-lite structure with 6.0x net leverage covenant.",
            "Technology sector exposure appeals to growth-oriented investors."
          ],
        },
        {
          issuer: "Caesars Entertainment",
          size: 1.5,
          ticker: "CZR",
          sector: "Gaming & Leisure",
          rating: "B-",
          pricing: "T+450 on 8Y",
          useOfProceeds: "Debt refinancing and general corporate purposes",
          commentary: [
            "Gaming sector benefits from post-pandemic recovery narrative.",
            "Regional gaming exposure provides defensive characteristics.",
            "First-lien secured structure attracts liability-sensitive buyers."
          ],
        }
      ];
    }
  }
  
  private generateSecondaryMarketData(reportType: 'IG' | 'LevFin'): SecondaryMarketData {
    if (reportType === 'IG') {
      return {
        fundFlows: {
          igFlows: 2.1, // $2.1B inflows
          hvFlows: 0.8,
          weeklyChange: 15.3,
        },
        tradingVolumes: {
          igVolume: 127.3, // $127.3B
          hvVolume: 89.2,
          volumeChange: 8.7,
        },
      };
    } else {
      return {
        fundFlows: {
          igFlows: 2.1,
          hvFlows: 0.8,
          weeklyChange: 15.3,
        },
        tradingVolumes: {
          igVolume: 127.3,
          hvVolume: 89.2,
          volumeChange: 8.7,
        },
      };
    }
  }
  
  private generateMarketCommentary(reportType: 'IG' | 'LevFin'): MarketCommentary {
    return {
      usMacro: [
        "November CPI data came in line with expectations at 0.2% m/m, supporting the Fed pause narrative.",
        "Labor market resilience continues with initial jobless claims remaining near historical lows.",
        "Consumer spending data suggests economic momentum heading into year-end holiday season."
      ],
      ratesOutlook: [
        "Fed fund futures pricing in 25bps of cuts by mid-2024 as inflation shows continued moderation.",
        "10-year Treasury yields stabilize around 4.5% after recent volatility driven by supply concerns.",
        "Yield curve dynamics remain inverted but showing signs of steepening on long-end outperformance."
      ],
      sentimentStrategy: [
        "Risk appetite returns as investors position for potential year-end rally in risk assets.",
        "Credit allocation strategies favor shorter-duration, higher-quality issuers amid rate uncertainty.",
        "ESG mandate flows continue to drive demand for sustainable and transition financing structures."
      ],
      globalContext: [
        "European credit markets benefit from ECB policy divergence expectations relative to Fed.",
        "Emerging market credit flows remain subdued on continued dollar strength and geopolitical risks.",
        "China property sector concerns persist but contagion risks appear contained to domestic markets."
      ],
    };
  }
  
  private generateKeyTakeaways(reportType: 'IG' | 'LevFin'): string[] {
    if (reportType === 'IG') {
      return [
        "Investment grade issuance accelerates as issuers take advantage of stable rate environment",
        "Credit spreads continue tightening trend supported by technical factors and fundamental resilience",
        "Technology and financial sectors lead weekly issuance activity with strong investor reception",
        "ESG-themed transactions see particularly robust demand from institutional investor base"
      ];
    } else {
      return [
        "Leveraged finance markets show selective issuance with focus on refinancing activity",
        "Covenant-lite structures remain the standard with limited investor pushback on terms",
        "Private equity sponsors maintain disciplined approach to new issuance amid valuation concerns",
        "Secondary trading volumes pick up as investors seek to rebalance portfolios ahead of year-end"
      ];
    }
  }
  
  private generateNextWeekOutlook(reportType: 'IG' | 'LevFin'): string {
    if (reportType === 'IG') {
      return "Next week's calendar features $35-40B in expected issuance led by high-grade industrials and utilities seeking to complete year-end financing objectives. Fed speakers will be closely watched for guidance on 2024 policy trajectory, while earnings updates from major issuers could influence sector rotation dynamics.";
    } else {
      return "The leveraged finance calendar remains light with $8-12B in expected issuance, primarily refinancing-driven transactions. M&A announcement activity could pick up as private equity sponsors look to deploy capital ahead of year-end, while secondary market technicals remain supportive of new issue reception.";
    }
  }
  
  exportToMarkdown(recap: WeeklyRecap): string {
    return `# ${recap.title}
## Week ending ${recap.weekEnding}

### Primary Market Data

**Supply & Issuance**
- Weekly issuance: $${recap.primaryMarketData.supply.weeklyIssuance}B (${recap.primaryMarketData.supply.weeklyIssuanceChange > 0 ? '+' : ''}${recap.primaryMarketData.supply.weeklyIssuanceChange}%)
- YTD issuance: $${recap.primaryMarketData.supply.ytdIssuance}B (${recap.primaryMarketData.supply.ytdIssuanceChange > 0 ? '+' : ''}${recap.primaryMarketData.supply.ytdIssuanceChange}%)

**Spreads**
- IG Index: ${recap.primaryMarketData.spreads.igIndex}bps (${recap.primaryMarketData.spreads.igIndexChange > 0 ? '+' : ''}${recap.primaryMarketData.spreads.igIndexChange}bps)
- HY Index: ${recap.primaryMarketData.spreads.hvIndex}bps (${recap.primaryMarketData.spreads.hvIndexChange > 0 ? '+' : ''}${recap.primaryMarketData.spreads.hvIndexChange}bps)

**Outlook:** ${recap.primaryMarketData.outlook}

**Sentiment:** ${recap.primaryMarketData.sentiment}

### Notable Issuances

${recap.notableIssuances.map(issuance => `
**${issuance.issuer} (${issuance.ticker})** - $${issuance.size}B
- *Sector:* ${issuance.sector} | *Rating:* ${issuance.rating}
- *Pricing:* ${issuance.pricing}
- *Use of Proceeds:* ${issuance.useOfProceeds}

${issuance.commentary.map(comment => `• ${comment}`).join('\n')}
`).join('\n')}

### Secondary Market Data

**Fund Flows**
- IG Flows: $${recap.secondaryMarketData.fundFlows.igFlows}B
- HY Flows: $${recap.secondaryMarketData.fundFlows.hvFlows}B
- Weekly Change: ${recap.secondaryMarketData.fundFlows.weeklyChange > 0 ? '+' : ''}${recap.secondaryMarketData.fundFlows.weeklyChange}%

**Trading Volumes**
- IG Volume: $${recap.secondaryMarketData.tradingVolumes.igVolume}B
- HY Volume: $${recap.secondaryMarketData.tradingVolumes.hvVolume}B
- Volume Change: ${recap.secondaryMarketData.tradingVolumes.volumeChange > 0 ? '+' : ''}${recap.secondaryMarketData.tradingVolumes.volumeChange}%

### Market Commentary

**US Macro**
${recap.marketCommentary.usMacro.map(comment => `• ${comment}`).join('\n')}

**Rates Outlook**
${recap.marketCommentary.ratesOutlook.map(comment => `• ${comment}`).join('\n')}

**Sentiment & Strategy**
${recap.marketCommentary.sentimentStrategy.map(comment => `• ${comment}`).join('\n')}

**Global Context**
${recap.marketCommentary.globalContext.map(comment => `• ${comment}`).join('\n')}

### Key Takeaways

${recap.keyTakeaways.map(takeaway => `• ${takeaway}`).join('\n')}

### Next Week Outlook

${recap.nextWeekOutlook}

---
*Generated on ${new Date(recap.generatedAt).toLocaleDateString('en-US', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}*`;
  }
  
  exportToHTML(recap: WeeklyRecap): string {
    const markdown = this.exportToMarkdown(recap);
    // In a real implementation, you would convert markdown to HTML
    // For now, return HTML-wrapped markdown
    return `
<!DOCTYPE html>
<html>
<head>
    <title>${recap.title}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #1a365d; border-bottom: 2px solid #e2e8f0; }
        h2 { color: #2d3748; margin-top: 30px; }
        h3 { color: #4a5568; }
        .metric { background: #f7fafc; padding: 10px; border-left: 4px solid #3182ce; margin: 10px 0; }
        .issuance { background: #fff5f5; padding: 15px; border: 1px solid #feb2b2; margin: 15px 0; }
        .commentary { background: #f0fff4; padding: 10px; border-left: 4px solid #38a169; }
    </style>
</head>
<body>
    <pre style="white-space: pre-wrap; font-family: inherit;">${markdown}</pre>
</body>
</html>`;
  }
}

export const recapGenerator = new RecapGenerator();