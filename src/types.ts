export type NavPage =
  | 'dashboard'
  | 'connect-email'
  | 'investigate'
  | 'fraud-engine'
  | 'transactions'
  | 'history'
  | 'recommendations'
  | 'notifications'
  | 'profile'
  | 'settings';

export type Verdict = 'Genuine' | 'Suspicious' | 'High-Risk Phishing';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  isVerified: boolean;
  gmailMode: 'none' | 'demo' | 'real';
  gmailConnectedEmail: string | null;
  gmailConnectedAt: string | null;
  avatarUrl: string | null;
  autoFlagThreshold: number;
  strictUrlScan: boolean;
  emailAlertsEnabled: boolean;
  createdAt: string;
}

export interface FeatureContribution {
  token: string;
  weight: number;
  direction: 'fraud' | 'genuine';
}

export interface ExtractedUrl {
  url: string;
  domain: string;
  protocol: string;
  suspicious: boolean;
  reasons: string[];
}

export interface TransactionDetails {
  detected: boolean;
  amountText: string | null;
  amountValue: number | null;
  currency: string | null;
  paymentRail: string | null;
  merchantOrRecipient: string | null;
  referenceIds: string[];
  urgencyWindow: string | null;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  riskScore: number;
  anomalyIndicators: string[];
  verificationChecklist: string[];
}

export interface Investigation {
  id: string;
  userId: string;
  source: string;
  senderName: string;
  senderEmail: string;
  senderDomain: string;
  subject: string;
  body: string;
  receivedDate: string;
  bankingCategory: string;
  isBankingEmail: boolean;
  riskScore: number;
  verdict: Verdict;
  confidence: number;
  mlBreakdown: {
    naiveBayesScore: number;
    logisticRegressionScore: number;
    heuristicScore: number;
  };
  extractedUrls: ExtractedUrl[];
  extractedRefIds: string[];
  extractedAmounts: string[];
  redFlags: string[];
  positiveSignals: string[];
  topFeatures: FeatureContribution[];
  recommendations: string[];
  transactionRiskScore: number;
  transactionStatus: string;
  transactionDetails: TransactionDetails;
  createdAt: string;
}

export interface DashboardData {
  user: UserProfile;
  stats: {
    totalAnalyzed: number;
    genuineCount: number;
    suspiciousCount: number;
    highRiskCount: number;
    avgRiskScore: number;
    transactionsDetected: number;
    criticalTransactions: number;
    unreadNotifications: number;
  };
  trend: Array<{
    day: string;
    genuine: number;
    suspicious: number;
    highRisk: number;
  }>;
  categoryBreakdown: Array<{ name: string; count: number }>;
  recentInvestigations: Investigation[];
  transactionOverview: Investigation[];
  recommendations: Array<{
    title: string;
    detail: string;
    priority: 'High' | 'Medium' | 'Info';
  }>;
}

export interface SampleBankingEmail {
  id: string;
  label: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  receivedDate: string;
  expectedHint: Verdict;
  category: string;
  body: string;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  trainingSamples: number;
  validationSamples: number;
  vocabularySize: number;
  confusionMatrix: {
    truePositives: number;
    trueNegatives: number;
    falsePositives: number;
    falseNegatives: number;
  };
  topFraudTokens: FeatureContribution[];
  topGenuineTokens: FeatureContribution[];
  modelsUsed: Array<{ name: string; weight: number; description: string }>;
  trainedAt: string;
}

export interface NotificationItem {
  id: string;
  type: 'high_risk' | 'suspicious' | 'info' | 'security';
  title: string;
  message: string;
  investigationId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface DemoGmailAccount {
  email: string;
  label: string;
  description: string;
}
