/**
 * Real ML-based banking email fraud detection & transaction security engine.
 * Combines:
 *  1. Multinomial Naive Bayes over TF-IDF unigrams + bigrams
 *  2. L2-Regularized Logistic Regression trained with gradient descent
 *  3. Structured domain, URL, header, and banking heuristic risk analyzer
 */

export interface TrainingSample {
  senderEmail: string;
  subject: string;
  body: string;
  label: 0 | 1; // 0 = Genuine, 1 = Fraud / Phishing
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

export interface FraudAnalysisResult {
  senderName: string;
  senderEmail: string;
  senderDomain: string;
  subject: string;
  body: string;
  receivedDate: string;
  bankingCategory: string;
  isBankingEmail: boolean;
  riskScore: number; // 0 - 100
  verdict: 'Genuine' | 'Suspicious' | 'High-Risk Phishing';
  confidence: number; // 50 - 99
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
  transactionDetails: TransactionDetails;
}

const KNOWN_BANK_DOMAINS: Array<{ brand: string; domains: string[] }> = [
  { brand: 'hdfc', domains: ['hdfcbank.com', 'hdfcbank.net'] },
  { brand: 'icici', domains: ['icicibank.com'] },
  { brand: 'sbi', domains: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com'] },
  { brand: 'axis', domains: ['axisbank.com'] },
  { brand: 'kotak', domains: ['kotak.com'] },
  { brand: 'chase', domains: ['chase.com'] },
  { brand: 'bank of america', domains: ['bankofamerica.com', 'ealerts.bankofamerica.com'] },
  { brand: 'bankofamerica', domains: ['bankofamerica.com', 'ealerts.bankofamerica.com'] },
  { brand: 'citi', domains: ['citi.com', 'citibank.com'] },
  { brand: 'citibank', domains: ['citi.com', 'citibank.com'] },
  { brand: 'wells fargo', domains: ['wellsfargo.com'] },
  { brand: 'wellsfargo', domains: ['wellsfargo.com'] },
  { brand: 'paypal', domains: ['paypal.com'] },
  { brand: 'hsbc', domains: ['hsbc.com', 'hsbc.co.uk'] },
  { brand: 'barclays', domains: ['barclays.co.uk', 'barclays.com'] },
  { brand: 'amex', domains: ['americanexpress.com', 'aexp.com'] },
  { brand: 'american express', domains: ['americanexpress.com', 'aexp.com'] },
  { brand: 'capital one', domains: ['capitalone.com'] },
  { brand: 'stripe', domains: ['stripe.com'] },
  { brand: 'bhim', domains: ['npci.org.in'] },
  { brand: 'upi', domains: ['npci.org.in'] }
];

const FREE_EMAIL_PROVIDERS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'protonmail.com',
  'aol.com', 'icloud.com', 'mail.com', 'yandex.com', 'gmx.com', 'zoho.com'
]);

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.click', '.tk', '.ml', '.ga', '.cf', '.gq', '.info',
  '.biz', '.buzz', '.live', '.support', '.vip', '.monster', '.shop', '.ru', '.cn', '.pw'
];

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'rb.gy', 'cutt.ly', 'shorturl.at', 'rebrand.ly'
]);

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could',
  'may', 'might', 'can', 'this', 'that', 'these', 'those', 'it', 'its', 'you',
  'your', 'yours', 'we', 'our', 'ours', 'they', 'their', 'if', 'not', 'no', 'so'
]);

const TRAINING_CORPUS: TrainingSample[] = [
  // Genuine banking emails (label: 0)
  { senderEmail: 'alerts@hdfcbank.com', subject: 'Rs. 1,250.00 debited from account XX4821', body: 'Dear customer, Rs. 1,250.00 has been debited via UPI reference 634120987654. Available balance Rs. 42,100. We never ask for OTP PIN CVV or password via email. Report unauthorized activity via official mobile banking app.', label: 0 },
  { senderEmail: 'alerts@hdfcbank.com', subject: 'Salary credited to your savings account', body: 'Your account XX4821 has been credited with Rs. 78,500.00 via NEFT ref HDFC202612018821. View details in the official HDFC Bank app.', label: 0 },
  { senderEmail: 'no.reply.alerts@chase.com', subject: 'Your monthly Chase statement is available', body: 'Hello, your monthly checking statement is ready. Sign in directly through chase.com or the official Chase Mobile app. We do not include clickable login forms inside statements.', label: 0 },
  { senderEmail: 'no.reply.alerts@chase.com', subject: 'Direct deposit received $3,420.00', body: 'A direct deposit of $3,420.00 has posted to your Chase checking account ending in 7104. Review your balance anytime in the official Chase app.', label: 0 },
  { senderEmail: 'alerts@icicibank.com', subject: 'IMPS transfer confirmation Rs. 12,000.00', body: 'Rs. 12,000.00 transferred successfully to beneficiary. Transaction reference ICICIMPS20264901. Never share OTP with anyone. Official portal icicibank.com.', label: 0 },
  { senderEmail: 'alerts@icicibank.com', subject: 'Credit card e-statement for December', body: 'Dear cardholder, your monthly credit card statement ending XX9102 is generated. Total due Rs. 18,450. Minimum due Rs. 925. Payment due date 05-Jan-2027. Log in via iMobile Pay.', label: 0 },
  { senderEmail: 'no-reply@sbi.co.in', subject: 'OTP login notification for OnlineSBI', body: 'A login attempt was initiated from your browser. Your OTP is delivered strictly via SMS to your registered mobile number. Never share OTP or password with bank representatives.', label: 0 },
  { senderEmail: 'no-reply@sbi.co.in', subject: 'Account balance update', body: 'Your State Bank of India savings account ending 5521 has closing balance Rs. 1,14,220.45 as of yesterday. Thank you for banking with SBI.', label: 0 },
  { senderEmail: 'service@paypal.com', subject: 'Receipt for your payment to Acme Books', body: 'You sent a payment of $42.50 USD to Acme Books LLC. Transaction ID 9PL20481KS92014. Log in directly at paypal.com to manage disputes or receipts.', label: 0 },
  { senderEmail: 'service@paypal.com', subject: 'You received a payment of $250.00', body: 'Client Studio sent you $250.00 USD. Transaction ID 4RM99102AB88120. View complete details in your official PayPal account at paypal.com.', label: 0 },
  { senderEmail: 'onlinebanking@ealerts.bankofamerica.com', subject: 'Security alert: New trusted device added', body: 'A new trusted device was registered on your profile. No action is needed if you recognize this activity. Visit bankofamerica.com directly if unauthorized.', label: 0 },
  { senderEmail: 'onlinebanking@ealerts.bankofamerica.com', subject: 'Scheduled bill payment completed', body: 'Your scheduled payment of $132.00 to City Electric Utility was completed on December 18. Reference BOA-BP-40129. Thank you for banking with us.', label: 0 },
  { senderEmail: 'alerts@citibank.com', subject: 'Card purchase alert $64.20', body: 'A purchase of $64.20 was made on your Citi card ending 4018 at Whole Foods Market. If you authorized this transaction, no action is needed.', label: 0 },
  { senderEmail: 'alerts@citibank.com', subject: 'AutoPay payment received', body: 'Thank you for your payment of $840.00 received on December 15. Your updated statement balance is available inside the official Citi Mobile app.', label: 0 },
  { senderEmail: 'alerts@wellsfargo.com', subject: 'Zelle payment sent $85.00', body: 'You sent $85.00 to Maya Lin via Zelle. Confirmation number WFZ881920. Questions? Sign in securely at wellsfargo.com or call the number on your card.', label: 0 },
  { senderEmail: 'alerts@axisbank.com', subject: 'UPI debit notification Rs. 680.00', body: 'Rs. 680.00 debited from Axis Bank account XX3319 to merchant metro.transit@okicici. UPI Ref 635209118204. Never share UPI PIN or OTP.', label: 0 },
  { senderEmail: 'alerts@kotak.com', subject: 'Fixed deposit maturity advice', body: 'Your Kotak Mahindra Bank Fixed Deposit bearing number FD901284 matures on 10-Jan-2027. Proceeds will auto-renew per your saved instruction.', label: 0 },
  { senderEmail: 'receipts@stripe.com', subject: 'Your receipt from DesignCraft Pro', body: 'Thank you for your subscription payment of $29.00 USD paid with Visa ending 8842. Receipt number #1948-2031.', label: 0 },
  { senderEmail: 'alerts@hsbc.com', subject: 'Standing order processed successfully', body: 'Your monthly standing order of GBP 450.00 to Riverside Housing was processed. Reference HSBC-SO-110294. Review via official HSBC Online Banking.', label: 0 },
  { senderEmail: 'no-reply@barclays.co.uk', subject: 'Your new contactless debit card has been dispatched', body: 'Your replacement debit card ending 6610 has been mailed to your registered address. Activate it safely inside the official Barclays app upon arrival.', label: 0 },
  { senderEmail: 'alerts@americanexpress.com', subject: 'Statement balance reminder', body: 'Your American Express statement for period ending Dec 19 is available. Balance $512.40. Please sign in directly at americanexpress.com.', label: 0 },
  { senderEmail: 'alerts@capitalone.com', subject: 'Credit score monthly update ready', body: 'Your monthly credit summary is ready to view inside the Capital One Mobile app. Remember we never ask for your SSN or password over email.', label: 0 },
  { senderEmail: 'alerts@hdfcbank.com', subject: 'ATM cash withdrawal alert Rs. 5,000.00', body: 'Cash withdrawal of Rs. 5,000.00 from ATM ID BLR0412 on account XX4821. Available balance Rs. 37,100. Report unauthorized use via official helpline.', label: 0 },
  { senderEmail: 'alerts@icicibank.com', subject: 'RTGS outward remittance settled', body: 'Your RTGS transfer of Rs. 2,15,000.00 ref ICICR202612119022 has been settled with recipient bank. Review inside iMobile Pay.', label: 0 },
  { senderEmail: 'no.reply.alerts@chase.com', subject: 'Paperless statement preferences confirmed', body: 'Thank you for enrolling account ...7104 in paperless statements. You will receive email alerts when each monthly statement is ready.', label: 0 },
  { senderEmail: 'service@paypal.com', subject: 'Monthly account summary available', body: 'Your November PayPal activity summary is ready. Log in by typing paypal.com in your browser to download your PDF statement.', label: 0 },
  { senderEmail: 'alerts@citibank.com', subject: 'Travel notice recorded for your card', body: 'Your travel itinerary notice for January 5 to January 14 has been recorded on card ending 4018. Safe travels from Citibank.', label: 0 },
  { senderEmail: 'alerts@wellsfargo.com', subject: 'Check deposit cleared $920.00', body: 'Your mobile check deposit of $920.00 submitted on December 14 has cleared and funds are now available in your checking account.', label: 0 },
  { senderEmail: 'alerts@axisbank.com', subject: 'Tax invoice for locker annual rent', body: 'Annual safe deposit locker rent invoice of Rs. 3,540.00 has been generated. Visit official Axis Bank portal or your home branch for details.', label: 0 },
  { senderEmail: 'no-reply@sbi.co.in', subject: 'Password changed confirmation', body: 'Your OnlineSBI profile password was successfully updated today. If you did not make this change, contact your branch immediately and freeze NetBanking.', label: 0 },
  { senderEmail: 'alerts@hdfcbank.com', subject: 'Cheque book dispatch confirmation', body: 'Your requested cheque book (25 leaves) for account XX4821 has been dispatched via Speed Post. Tracking reference available in NetBanking.', label: 0 },
  { senderEmail: 'alerts@kotak.com', subject: 'Interest credited to savings account', body: 'Quarterly savings interest of Rs. 1,148.00 has been credited to your account XX7741. No action is required from your side.', label: 0 },
  { senderEmail: 'alerts@hsbc.com', subject: 'International transfer receipt', body: 'Your global money transfer of EUR 600.00 has been completed. Reference HSBC-GMT-88201. Access your receipt in the HSBC app.', label: 0 },
  { senderEmail: 'alerts@americanexpress.com', subject: 'Auto-pay confirmation thank you', body: 'We have processed your scheduled payment of $1,120.00 from your linked bank account. Thank you for being a valued card member.', label: 0 },
  { senderEmail: 'alerts@capitalone.com', subject: 'Card payment posted', body: 'Your payment of $300.00 posted to your Venture card ending 2093. Available credit updated automatically in the official app.', label: 0 },
  { senderEmail: 'alerts@icicibank.com', subject: 'Standing instruction executed for SIP', body: 'Mutual fund SIP debit of Rs. 10,000.00 executed successfully. Reference ICICSIP992014. View portfolio inside official mobile banking app.', label: 0 },
  { senderEmail: 'no.reply.alerts@chase.com', subject: 'Wire transfer receipt domestic', body: 'Confirmation: Domestic wire of $1,500.00 sent successfully on Dec 12. Wire reference CHW-2026-44102. Keep this confirmation for your records.', label: 0 },
  { senderEmail: 'service@paypal.com', subject: 'Security notification: Two-step verification enabled', body: 'Two-step verification is now active on your PayPal account. If you did not enable this setting, sign in directly at paypal.com to reset your password.', label: 0 },
  { senderEmail: 'alerts@wellsfargo.com', subject: 'Low balance threshold alert', body: 'As requested, your checking account balance dropped below your configured alert threshold of $500.00. Review balances anytime in the Wells Fargo app.', label: 0 },
  { senderEmail: 'alerts@axisbank.com', subject: 'FD renewal advice confirmed', body: 'Your term deposit renewal has been completed per your instructions. Principal Rs. 50,000.00 renewed for 12 months at 7.1% p.a.', label: 0 },
  { senderEmail: 'alerts@hdfcbank.com', subject: 'FASTag toll deduction alert', body: 'Rs. 120.00 deducted from your HDFC FASTag wallet for Electronic City Plaza. Balance Rs. 1,430.00. Ref FTG88392011.', label: 0 },
  { senderEmail: 'alerts@citibank.com', subject: 'Digital statement enrollment confirmation', body: 'Your email preferences have been updated to paperless delivery. Log in via official Citi Mobile app whenever you need past statements.', label: 0 },

  // Fraud & Phishing banking emails (label: 1)
  { senderEmail: 'kyc-update@hdfcbank-secure-verify.xyz', subject: 'URGENT: Account blocked in 24 hours complete KYC immediately', body: 'Your KYC expired today. Click http://hdfcbank-secure-verify.xyz/login to submit PAN Aadhaar ATM PIN and NetBanking password immediately or account will be permanently suspended.', label: 1 },
  { senderEmail: 'security@chasse-alert-support.top', subject: 'Immediate Action: $4,890 wire transfer pending cancel now', body: 'Suspicious login from unknown device! Cancel wire transfer within 30 minutes by verifying your card number CVV and OTP at http://192.46.210.44/cancel.', label: 1 },
  { senderEmail: 'refunds.desk@gmail.com', subject: 'Claim Rs. 15,000 UPI cashback refund urgently', body: 'Congratulations! Approve the pending UPI collect request and enter your 6-digit UPI PIN fast at https://bit.ly/upi-claim-fast before it expires tonight!', label: 1 },
  { senderEmail: 'alerts@paypal-account-restore.info', subject: 'Your PayPal account has been limited verify identity', body: 'Unusual activity detected. Account suspended. Click here immediately to unlock your account and enter login password and SSN http://paypal-restore.info/signin.', label: 1 },
  { senderEmail: 'helpdesk@sbi-kyc-portal.tk', subject: 'YONO SBI blocked update PAN card immediately', body: 'Dear customer your YONO account blocked today. Update PAN card and enter OTP verification code urgently at http://sbi-kyc-portal.tk/yono-login.', label: 1 },
  { senderEmail: 'approvals@fast-loan-disburse.click', subject: 'Pre-approved instant loan $25,000 no credit check', body: 'Pay refundable processing fee of $195 via wire or gift card and submit online banking credentials within 2 hours to release funds immediately.', label: 1 },
  { senderEmail: 'security@icici-verify-now.xyz', subject: 'Final warning: Debit card permanently deactivated', body: 'Your ICICI debit card will be deactivated today unless you re-verify card number, expiry date, CVV and OTP at http://icici-verify-now.xyz/card.', label: 1 },
  { senderEmail: 'bank.security.team@yahoo.com', subject: 'Unusual login alert confirm your identity now', body: 'We locked your bank account due to failed login attempts. Reply immediately with your username password and one time password OTP to restore access.', label: 1 },
  { senderEmail: 'rewards@citi-points-portal.info', subject: '18,500 reward points expiring tonight redeem now', body: 'Your points worth $185 expire at midnight. Confirm card expiry, CVV and billing ZIP to claim voucher at https://citi-points-portal.info/redeem.', label: 1 },
  { senderEmail: 'support@bankofamerica-locked.ru', subject: 'Urgent security notice account suspended', body: 'Temporary hold placed on your checking account. Verify your identity immediately via http://bankofamerica-locked.ru/verify to prevent permanent closure.', label: 1 },
  { senderEmail: 'billing@merchant-invoice-pay.co', subject: 'Overdue invoice $680 automatic debit pending', body: 'Dispute or cancel your upcoming automatic debit before tomorrow 8am by logging in at https://tinyurl.com/dispute-inv-4092 urgently.', label: 1 },
  { senderEmail: 'compliance@axis-netbank-kyc.buzz', subject: 'Mandatory Re-KYC update avoid penalty fee', body: 'Failure to complete Re-KYC within 12 hours will freeze all funds and charge Rs. 5,000 penalty. Update now at http://axis-netbank-kyc.buzz/rekyc.', label: 1 },
  { senderEmail: 'verify@wellsfargo-auth-help.xyz', subject: 'Verify your ATM PIN to stop unauthorized charge', body: 'Someone attempted to withdraw $1,900. Enter your debit card PIN and OTP right now at http://185.220.101.8/wf-stop to secure funds.', label: 1 },
  { senderEmail: 'winner@kotak-lottery-prize.ml', subject: 'Congratulations you won Rs. 5,00,000 banking reward', body: 'Transfer refundable tax fee Rs. 2,500 immediately to claim your prize money. Reply with account number, IFSC and UPI PIN today.', label: 1 },
  { senderEmail: 'admin@hsbc-secure-portal.pw', subject: 'Action required: Confirm pending international wire', body: 'A pending payment of $9,200 is awaiting approval. Sign in at http://hsbc-secure-portal.pw/confirm and provide your security token code immediately.', label: 1 },
  { senderEmail: 'noreply@amex-card-freeze.top', subject: 'Your American Express card is frozen verify now', body: 'To unfreeze your card within 1 hour enter full card number, CVV, mother maiden name and online password at https://amex-card-freeze.top/unfreeze.', label: 1 },
  { senderEmail: 'service@paypaI-billing.com', subject: 'Unpaid balance detected account closure warning', body: 'Notice: Your account faces immediate termination unless you confirm your bank routing number and login credentials at http://paypaI-billing.com/fix.', label: 1 },
  { senderEmail: 'care@hdfc-otp-verify.click', subject: 'Urgent OTP verification required to receive refund', body: 'Refund of Rs. 8,499 stuck in clearing. Send us the 6-digit OTP you just received on SMS immediately so our officer can credit funds.', label: 1 },
  { senderEmail: 'alerts@chase-verify-center.info', subject: 'Password expiry notice reset immediately', body: 'Your banking password expires in 2 hours. Keep current access by clicking http://chase-verify-center.info/reset-pwd and verifying your SSN.', label: 1 },
  { senderEmail: 'fraud-desk@citibnk-secure.xyz', subject: 'Unauthorized Apple Pay device linked cancel fast', body: 'A new phone was added to your Citi account. If this was not you click here immediately to enter CVV and cancel https://bit.ly/citi-stop-now.', label: 1 },
  { senderEmail: 'support@upi-collect-help.tk', subject: 'Accept Rs. 7,500 payment from buyer immediately', body: 'Buyer sent Rs. 7,500 via QR code. Scan the QR code and enter your UPI PIN to receive money into your account right away.', label: 1 },
  { senderEmail: 'manager@urgent-wire-release.shop', subject: 'Confidential urgent wire transfer approval needed', body: 'Process an urgent wire of $14,750 to new beneficiary account immediately. Do not call headquarters. Confirm transfer password via email.', label: 1 },
  { senderEmail: 'verify@barclays-alert-desk.ga', subject: 'Important: Update tax compliance details today', body: 'Your account will be restricted permanently if tax details are missing. Click http://barclays-alert-desk.ga/tax to submit bank login.', label: 1 },
  { senderEmail: 'security@capitalone-signin.live', subject: 'Suspicious card charge $1,120.50 dispute now', body: 'We blocked a potential fraud charge of $1,120.50. Verify full card number, expiration date, CVV and SMS passcode at http://capitalone-signin.live.', label: 1 },
  { senderEmail: 'desk@sbi-refund-claim.xyz', subject: 'Income tax refund approved Rs. 28,400 claim link', body: 'Your refund of Rs. 28,400 is ready for direct bank credit. Enter ATM PIN, NetBanking password and OTP at https://sbi-refund-claim.xyz/claim.', label: 1 },
  { senderEmail: 'info@bank-kyc-helpdesk.outlook.com', subject: 'Last chance before account freeze update Aadhar', body: 'Submit scanned ID, PAN number, account number and mobile OTP urgently to prevent immediate account block and legal action.', label: 1 },
  { senderEmail: 'alert@hdfcbank-login-safe.club', subject: 'Account compromised change password immediately', body: 'Critical breach warning! Log in now at http://hdfcbank-login-safe.club/auth to protect your balance from being drained in 30 minutes.', label: 1 },
  { senderEmail: 'billing@stripe-suspend-alert.xyz', subject: 'Merchant payout paused verify bank account', body: 'Your payouts are suspended pending urgent identity check. Re-enter login password and debit card CVV at http://stripe-suspend-alert.xyz/payout.', label: 1 },
  { senderEmail: 'verify@icici-card-upgrade.top', subject: 'Zero fee credit limit increase Rs. 5,00,000', body: 'Pre-approved instant limit upgrade. Click https://bit.ly/icici-limit-fast and enter your OTP code and card PIN to activate now.', label: 1 },
  { senderEmail: 'recovery@paypal-security-team.ru', subject: 'Someone tried to login to your account reset', body: 'Urgent unauthorized sign in attempt detected. Verify your account immediately at http://paypal-security-team.ru/verify or face permanent suspension.', label: 1 },
  { senderEmail: 'support@axisbank-care-verify.info', subject: 'PAN link pending debit card blocked tomorrow', body: 'Link your PAN card before midnight to avoid card deactivation. Provide card details and OTP at http://axisbank-care-verify.info/pan.', label: 1 },
  { senderEmail: 'alerts@wells-farg0-verify.xyz', subject: 'Confirm $3,200 Zelle transfer within 15 minutes', body: 'Did you send $3,200 to unknown recipient? Cancel immediately by entering your username password and security code at http://wells-farg0-verify.xyz.', label: 1 },
  { senderEmail: 'help@quick-credit-approval.click', subject: 'Guaranteed business loan $50,000 instant approval', body: 'No documents required! Send upfront verification fee of $350 via crypto or gift card and confirm routing number today.', label: 1 },
  { senderEmail: 'notice@bank-alert-verify.com', subject: 'Immediate action needed: suspicious login attempt', body: 'Your account access has been temporarily suspended. Click http://45.134.212.19/bank/login to restore access immediately using your PIN.', label: 1 },
  { senderEmail: 'claims@kotak-cashback-desk.cf', subject: 'Unclaimed cashback Rs. 9,800 expires in 1 hour', body: 'Approve pending collect request and share OTP to withdraw your cashback instantly into your savings account at https://kotak-cashback-desk.cf.', label: 1 },
  { senderEmail: 'security@chase-account-locked.info', subject: 'We detected unusual spending on your Chase card', body: 'Your card is locked. Confirm full card number CVV expiry and password right now at http://chase-account-locked.info/unlock.', label: 1 },
  { senderEmail: 'service@citi-kyc-update.top', subject: 'Account frozen under regulatory audit verify fast', body: 'Failure to verify KYC and submit login credentials within 6 hours will result in permanent seizure of account balance.', label: 1 },
  { senderEmail: 'alert@fast-refund-portal.xyz', subject: 'Double charge reversal Rs. 6,200 action required', body: 'To process your double debit reversal quickly click https://tinyurl.com/reverse-6200 and enter your 6-digit UPI PIN.', label: 1 },
  { senderEmail: 'fraud@hsbc-verify-check.ml', subject: 'Security alert confirm card PIN to stop transfer', body: 'Pending transfer of GBP 2,950 detected. Verify PIN, CVV and SMS passcode immediately at http://hsbc-verify-check.ml/stop.', label: 1 },
  { senderEmail: 'official.bank.alerts@gmail.com', subject: 'Urgent bank verification account suspended today', body: 'Dear user, we suspended your account for safety. Reply to this email with your account number, password, ATM PIN and OTP immediately.', label: 1 },
  { senderEmail: 'kyc@sbi-update-online.buzz', subject: 'YONO app access expiring update mobile number', body: 'Prevent permanent account block by updating your KYC and OTP verification code right away at http://sbi-update-online.buzz/update.', label: 1 },
  { senderEmail: 'desk@paypal-dispute-help.click', subject: 'Buyer opened $1,400 dispute respond within 1 hour', body: 'If you do not verify your account password and card CVV within 1 hour $1,400 will be forcibly debited. http://paypal-dispute-help.click.', label: 1 }
];

function tokenize(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/https?:\/\/[^\s)]+/g, ' url_link ')
    .replace(/[^\w\s₹$£€.%-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = cleaned
    .split(' ')
    .map((w) => w.replace(/^[.,-]+|[.,-]+$/g, ''))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const tokens: string[] = [...words];
  // Add bigrams for stronger contextual phishing phrase modeling
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]}_${words[i + 1]}`);
  }
  return tokens;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function sigmoid(z: number): number {
  if (z > 20) return 1;
  if (z < -20) return 0;
  return 1 / (1 + Math.exp(-z));
}

function extractDomain(email: string): string {
  const match = email.toLowerCase().trim().match(/@([a-z0-9.-]+\.[a-z]{2,})/i);
  return match ? match[1] : '';
}

function isOfficialDomain(domain: string, officialDomains: string[]): boolean {
  return officialDomains.some((d) => domain === d || domain.endsWith(`.${d}`));
}

function detectSpoofedBrand(senderName: string, senderEmail: string, subject: string, body: string): {
  isSpoofed: boolean;
  isOfficialMatch: boolean;
  brand: string | null;
  reason: string | null;
} {
  const domain = extractDomain(senderEmail);
  const fullContext = `${senderName} ${subject} ${body}`.toLowerCase();

  for (const entry of KNOWN_BANK_DOMAINS) {
    if (fullContext.includes(entry.brand)) {
      if (domain && isOfficialDomain(domain, entry.domains)) {
        return { isSpoofed: false, isOfficialMatch: true, brand: entry.brand, reason: null };
      }
      if (domain && FREE_EMAIL_PROVIDERS.has(domain)) {
        return {
          isSpoofed: true,
          isOfficialMatch: false,
          brand: entry.brand,
          reason: `Sender claims to represent "${entry.brand.toUpperCase()}" but uses a public free email provider (@${domain}).`
        };
      }
      if (domain) {
        // Check exact brand containment or typosquatting edit distance
        const baseDomain = domain.split('.').slice(0, -1).join('.');
        const normalizedBrand = entry.brand.replace(/\s+/g, '');
        const minDist = Math.min(...entry.domains.map((d) => levenshtein(domain, d)));
        if (minDist > 0 && minDist <= 3) {
          return {
            isSpoofed: true,
            isOfficialMatch: false,
            brand: entry.brand,
            reason: `Lookalike/typosquatted domain detected: "${domain}" closely mimics official "${entry.domains[0]}".`
          };
        }
        if (baseDomain.includes(normalizedBrand) && !isOfficialDomain(domain, entry.domains)) {
          return {
            isSpoofed: true,
            isOfficialMatch: false,
            brand: entry.brand,
            reason: `Unofficial brand impersonation domain "${domain}" does not match official "${entry.domains.join(' or ')}".`
          };
        }
        // Mentioned bank in subject/senderName while coming from completely unrelated domain
        if (`${senderName} ${subject}`.toLowerCase().includes(entry.brand)) {
          return {
            isSpoofed: true,
            isOfficialMatch: false,
            brand: entry.brand,
            reason: `Sender/subject references "${entry.brand.toUpperCase()}" while sender domain is unrecognized ("${domain}").`
          };
        }
      }
    }
  }
  return { isSpoofed: false, isOfficialMatch: false, brand: null, reason: null };
}

export function extractUrlsFromText(text: string): ExtractedUrl[] {
  const regex = /https?:\/\/[^\s"'<>)\]]+/gi;
  const rawMatches = text.match(regex) || [];
  const unique = Array.from(new Set(rawMatches.map((u) => u.replace(/[.,;!?]+$/, ''))));

  return unique.map((rawUrl) => {
    let domain = '';
    let protocol = 'https:';
    const reasons: string[] = [];

    try {
      const parsed = new URL(rawUrl);
      domain = parsed.hostname.toLowerCase();
      protocol = parsed.protocol;

      if (protocol === 'http:') {
        reasons.push('Unencrypted HTTP link (missing HTTPS TLS protection)');
      }
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(domain)) {
        reasons.push('Direct IP address URL instead of a verified bank domain');
      }
      if (URL_SHORTENERS.has(domain)) {
        reasons.push('URL shortener hides the true destination website');
      }
      if (SUSPICIOUS_TLDS.some((tld) => domain.endsWith(tld))) {
        reasons.push('High-risk top-level domain commonly used in phishing campaigns');
      }
      if (domain.includes('xn--')) {
        reasons.push('Punycode/homograph characters detected in domain name');
      }
      if (domain.split('.').length >= 4) {
        reasons.push('Excessive nested subdomains designed to obscure true host');
      }
      const lowerPath = `${domain}${parsed.pathname}${parsed.search}`.toLowerCase();
      const riskyWords = ['kyc', 'verify', 'login', 'signin', 'otp', 'pin', 'cvv', 'unlock', 'suspend', 'refund', 'claim', 'cancel-wire', 'update-pan', 'reset-pwd', 'dispute'];
      if (riskyWords.some((k) => lowerPath.includes(k))) {
        const isKnownOfficial = KNOWN_BANK_DOMAINS.some((b) => isOfficialDomain(domain, b.domains));
        if (!isKnownOfficial) {
          reasons.push('Sensitive authentication/refund keyword on an unverified domain');
        }
      }
      // Lookalike bank keyword inside non-official host
      for (const bank of KNOWN_BANK_DOMAINS) {
        const compact = bank.brand.replace(/\s+/g, '');
        if (compact.length >= 3 && domain.includes(compact) && !isOfficialDomain(domain, bank.domains)) {
          reasons.push(`Link contains "${bank.brand.toUpperCase()}" keyword on an unofficial host`);
          break;
        }
      }
    } catch {
      reasons.push('Malformed or obfuscated URL structure');
    }

    return {
      url: rawUrl,
      domain: domain || 'unknown',
      protocol,
      suspicious: reasons.length > 0,
      reasons
    };
  });
}

export function extractReferenceIds(text: string): string[] {
  const patterns = [
    /\b(?:UPI|UTR|TXN|IMPS|NEFT|RTGS|REF|KYC|INV|LN|RWD|BOA-SEC|CHASE-STMT|SBI-AUTH|ICICN|HDFCN|CHW|FTG)[A-Z0-9-]{4,24}\b/gi,
    /(?:Reference|Ref|Transaction|UTR|Invoice)\s*(?:No|ID|Number|#)?[:\s#]+([A-Z0-9-]{6,24})/gi
  ];
  const found = new Set<string>();
  for (const pat of patterns) {
    let m: RegExpExecArray | null;
    while ((m = pat.exec(text)) !== null) {
      const val = (m[1] || m[0]).trim().replace(/[.,;:]+$/, '');
      if (val.length >= 6 && /\d/.test(val)) {
        found.add(val.toUpperCase());
      }
    }
  }
  return Array.from(found).slice(0, 6);
}

export function extractMonetaryAmounts(text: string): Array<{ text: string; value: number; currency: string }> {
  const results: Array<{ text: string; value: number; currency: string }> = [];
  const regex = /(Rs\.?|INR|USD|EUR|GBP|\$|₹|€|£)\s*([0-9]{1,3}(?:,[0-9]{2,3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/gi;
  let m: RegExpExecArray | null;
  const seen = new Set<string>();

  while ((m = regex.exec(text)) !== null) {
    const rawSym = m[1].toUpperCase();
    const numStr = m[2];
    const value = parseFloat(numStr.replace(/,/g, ''));
    if (Number.isNaN(value) || value <= 0) continue;

    let currency = 'USD';
    if (rawSym === '₹' || rawSym.startsWith('RS') || rawSym === 'INR') currency = 'INR';
    else if (rawSym === '€' || rawSym === 'EUR') currency = 'EUR';
    else if (rawSym === '£' || rawSym === 'GBP') currency = 'GBP';

    const display = `${m[1]}${m[1].endsWith('.') ? ' ' : ''}${numStr}`.replace(/\s+/g, ' ');
    if (!seen.has(display)) {
      seen.add(display);
      results.push({ text: display, value, currency });
    }
  }
  return results.slice(0, 6);
}

export function detectBankingCategory(subject: string, body: string): { category: string; isBanking: boolean } {
  const text = `${subject} ${body}`.toLowerCase();
  const categories: Array<{ name: string; keywords: string[] }> = [
    { name: 'Bank KYC Notification', keywords: ['kyc', 're-kyc', 'pan card', 'aadhaar', 'pan link', 'compliance verification'] },
    { name: 'Account Blocking Warning', keywords: ['blocked', 'suspended', 'frozen', 'deactivated', 'permanent closure', 'account hold', 'account restricted'] },
    { name: 'Suspicious Login Notification', keywords: ['suspicious login', 'unknown device', 'unauthorized sign', 'new trusted device', 'login attempt', 'recognized device'] },
    { name: 'OTP Notification', keywords: ['otp', 'one-time password', 'verification code', 'passcode', 'security token'] },
    { name: 'UPI Transaction', keywords: ['upi', 'vpa', 'bhim', 'collect request', 'qr code', 'upi pin'] },
    { name: 'Money Transfer', keywords: ['wire transfer', 'neft', 'imps', 'rtgs', 'zelle', 'remittance', 'transferred', 'beneficiary'] },
    { name: 'Loan and Credit Card Notification', keywords: ['loan', 'credit card', 'reward points', 'apr', 'cardholder', 'limit upgrade', 'e-statement'] },
    { name: 'Payment Request', keywords: ['payment request', 'overdue invoice', 'automatic debit pending', 'scheduled renewal', 'upcoming debit'] },
    { name: 'Payment Confirmation', keywords: ['receipt for your payment', 'payment confirmation', 'payment received', 'payment completed', 'subscription payment'] },
    { name: 'Debit and Credit Alert', keywords: ['debited', 'credited', 'purchase alert', 'atm cash withdrawal', 'fastag', 'available balance'] },
    { name: 'Account Security Alert', keywords: ['security alert', 'password changed', 'two-step verification', 'fraud protection', 'compromised'] },
    { name: 'Bank Account Notification', keywords: ['bank statement', 'monthly statement', 'fixed deposit', 'cheque book', 'savings account', 'checking account', 'direct deposit', 'interest credited'] }
  ];

  for (const cat of categories) {
    if (cat.keywords.some((k) => text.includes(k))) {
      return { category: cat.name, isBanking: true };
    }
  }

  const genericBankWords = ['bank', 'account', 'transaction', 'payment', 'balance', 'card', 'transfer', 'statement', 'debit', 'credit'];
  const matches = genericBankWords.filter((k) => text.includes(k)).length;
  return {
    category: matches >= 1 ? 'Bank Account Notification' : 'General / Non-Banking',
    isBanking: matches >= 1
  };
}

class FraudMLEngine {
  private vocab = new Map<string, number>();
  private idf: number[] = [];
  private nbLogProbFraud: number[] = [];
  private nbLogProbGenuine: number[] = [];
  private nbPriorFraud = 0;
  private nbPriorGenuine = 0;
  private lrWeights: number[] = [];
  private lrBias = 0;
  private metrics: ModelMetrics | null = null;

  constructor() {
    this.trainAndEvaluate();
  }

  private buildTfIdfVector(tokens: string[]): Map<number, number> {
    const counts = new Map<number, number>();
    for (const t of tokens) {
      const idx = this.vocab.get(t);
      if (idx !== undefined) {
        counts.set(idx, (counts.get(idx) || 0) + 1);
      }
    }
    const vec = new Map<number, number>();
    let normSq = 0;
    for (const [idx, cnt] of counts.entries()) {
      const tf = 1 + Math.log(cnt);
      const val = tf * this.idf[idx];
      vec.set(idx, val);
      normSq += val * val;
    }
    const norm = Math.sqrt(normSq) || 1;
    for (const [idx, val] of vec.entries()) {
      vec.set(idx, val / norm);
    }
    return vec;
  }

  private fitModels(samples: TrainingSample[]) {
    const tokenized = samples.map((s) => {
      const domain = extractDomain(s.senderEmail);
      const tld = domain.includes('.') ? domain.slice(domain.lastIndexOf('.')) : '';
      return tokenize(`${s.subject} ${s.subject} ${s.body} sender_${domain.replace(/\./g, '_')} tld_${tld}`);
    });

    // Build vocabulary with doc frequency >= 1
    const docFreq = new Map<string, number>();
    for (const toks of tokenized) {
      const unique = new Set(toks);
      for (const t of unique) {
        docFreq.set(t, (docFreq.get(t) || 0) + 1);
      }
    }

    this.vocab.clear();
    const dfList: number[] = [];
    for (const [tok, df] of docFreq.entries()) {
      if (df >= 2 || tok.startsWith('tld_') || tok.includes('otp') || tok.includes('pin') || tok.includes('cvv') || tok.includes('kyc')) {
        this.vocab.set(tok, dfList.length);
        dfList.push(df);
      }
    }

    const N = samples.length;
    const V = this.vocab.size;
    this.idf = dfList.map((df) => Math.log((N + 1) / (df + 1)) + 1);

    // 1. Multinomial Naive Bayes
    const fraudCounts = new Float64Array(V);
    const genuineCounts = new Float64Array(V);
    let totalFraudToks = 0;
    let totalGenuineToks = 0;
    let fraudDocs = 0;
    let genuineDocs = 0;

    for (let i = 0; i < N; i++) {
      const isFraud = samples[i].label === 1;
      if (isFraud) fraudDocs++;
      else genuineDocs++;

      for (const t of tokenized[i]) {
        const idx = this.vocab.get(t);
        if (idx === undefined) continue;
        if (isFraud) {
          fraudCounts[idx] += 1;
          totalFraudToks += 1;
        } else {
          genuineCounts[idx] += 1;
          totalGenuineToks += 1;
        }
      }
    }

    const alpha = 1.0; // Laplace smoothing
    this.nbPriorFraud = Math.log((fraudDocs + 1) / (N + 2));
    this.nbPriorGenuine = Math.log((genuineDocs + 1) / (N + 2));
    this.nbLogProbFraud = Array.from(fraudCounts, (c) => Math.log((c + alpha) / (totalFraudToks + alpha * V)));
    this.nbLogProbGenuine = Array.from(genuineCounts, (c) => Math.log((c + alpha) / (totalGenuineToks + alpha * V)));

    // 2. L2-Regularized Logistic Regression on TF-IDF vectors
    const vectors = tokenized.map((toks) => this.buildTfIdfVector(toks));
    this.lrWeights = new Array(V).fill(0);
    this.lrBias = 0;

    const learningRate = 0.85;
    const lambda = 0.015;
    const epochs = 85;

    for (let epoch = 0; epoch < epochs; epoch++) {
      const gradW = new Float64Array(V);
      let gradB = 0;

      for (let i = 0; i < N; i++) {
        const vec = vectors[i];
        let z = this.lrBias;
        for (const [idx, val] of vec.entries()) {
          z += this.lrWeights[idx] * val;
        }
        const pred = sigmoid(z);
        const err = pred - samples[i].label;
        gradB += err;
        for (const [idx, val] of vec.entries()) {
          gradW[idx] += err * val;
        }
      }

      this.lrBias -= (learningRate * gradB) / N;
      for (let j = 0; j < V; j++) {
        this.lrWeights[j] -= learningRate * (gradW[j] / N + lambda * this.lrWeights[j]);
      }
    }
  }

  private predictRaw(senderEmail: string, subject: string, body: string): {
    nbProb: number;
    lrProb: number;
    topContributions: FeatureContribution[];
  } {
    const domain = extractDomain(senderEmail);
    const tld = domain.includes('.') ? domain.slice(domain.lastIndexOf('.')) : '';
    const tokens = tokenize(`${subject} ${subject} ${body} sender_${domain.replace(/\./g, '_')} tld_${tld}`);

    // Naive Bayes log-posterior
    let logFraud = this.nbPriorFraud;
    let logGenuine = this.nbPriorGenuine;
    for (const t of tokens) {
      const idx = this.vocab.get(t);
      if (idx === undefined) continue;
      logFraud += this.nbLogProbFraud[idx];
      logGenuine += this.nbLogProbGenuine[idx];
    }
    const maxLog = Math.max(logFraud, logGenuine);
    const expF = Math.exp(logFraud - maxLog);
    const expG = Math.exp(logGenuine - maxLog);
    const nbProb = expF / (expF + expG);

    // Logistic Regression probability + explainable feature weights
    const vec = this.buildTfIdfVector(tokens);
    let z = this.lrBias;
    const contribs: Array<{ token: string; impact: number }> = [];
    const reverseVocab: string[] = [];
    for (const [tok, idx] of this.vocab.entries()) {
      reverseVocab[idx] = tok;
    }

    for (const [idx, val] of vec.entries()) {
      const impact = this.lrWeights[idx] * val;
      z += impact;
      const tok = reverseVocab[idx];
      if (tok && !tok.startsWith('sender_') && !tok.startsWith('tld_') && tok !== 'url_link') {
        contribs.push({ token: tok.replace(/_/g, ' '), impact });
      }
    }

    const lrProb = sigmoid(z);
    contribs.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
    const topContributions: FeatureContribution[] = contribs.slice(0, 8).map((c) => ({
      token: c.token,
      weight: Number(Math.abs(c.impact).toFixed(3)),
      direction: c.impact >= 0 ? 'fraud' : 'genuine'
    }));

    return { nbProb, lrProb, topContributions };
  }

  private trainAndEvaluate() {
    // Deterministic stratified 80/20 split for real validation metrics
    const fraud = TRAINING_CORPUS.filter((s) => s.label === 1);
    const genuine = TRAINING_CORPUS.filter((s) => s.label === 0);

    const valSamples: TrainingSample[] = [];
    const trainSamples: TrainingSample[] = [];

    fraud.forEach((s, i) => (i % 5 === 0 ? valSamples.push(s) : trainSamples.push(s)));
    genuine.forEach((s, i) => (i % 5 === 0 ? valSamples.push(s) : trainSamples.push(s)));

    // Fit on training fold to compute genuine out-of-sample metrics
    this.fitModels(trainSamples);
    let tp = 0, tn = 0, fp = 0, fn = 0;

    for (const s of valSamples) {
      const { nbProb, lrProb } = this.predictRaw(s.senderEmail, s.subject, s.body);
      const heur = this.computeHeuristicScore('', s.senderEmail, s.subject, s.body).score / 100;
      const combined = nbProb * 0.25 + lrProb * 0.35 + heur * 0.4;
      const pred = combined >= 0.48 ? 1 : 0;
      if (pred === 1 && s.label === 1) tp++;
      else if (pred === 0 && s.label === 0) tn++;
      else if (pred === 1 && s.label === 0) fp++;
      else fn++;
    }

    const total = valSamples.length || 1;
    const accuracy = (tp + tn) / total;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 1;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 1;
    const f1Score = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 1;

    // Refit on FULL corpus for maximum live inference quality
    this.fitModels(TRAINING_CORPUS);

    const allWeights: Array<{ token: string; w: number }> = [];
    for (const [tok, idx] of this.vocab.entries()) {
      if (tok.startsWith('sender_') || tok.startsWith('tld_') || tok === 'url_link') continue;
      allWeights.push({ token: tok.replace(/_/g, ' '), w: this.lrWeights[idx] });
    }
    const topFraudTokens: FeatureContribution[] = allWeights
      .filter((x) => x.w > 0)
      .sort((a, b) => b.w - a.w)
      .slice(0, 10)
      .map((x) => ({ token: x.token, weight: Number(x.w.toFixed(3)), direction: 'fraud' }));

    const topGenuineTokens: FeatureContribution[] = allWeights
      .filter((x) => x.w < 0)
      .sort((a, b) => a.w - b.w)
      .slice(0, 10)
      .map((x) => ({ token: x.token, weight: Number(Math.abs(x.w).toFixed(3)), direction: 'genuine' }));

    this.metrics = {
      accuracy: Number((accuracy * 100).toFixed(1)),
      precision: Number((precision * 100).toFixed(1)),
      recall: Number((recall * 100).toFixed(1)),
      f1Score: Number((f1Score * 100).toFixed(1)),
      trainingSamples: TRAINING_CORPUS.length,
      validationSamples: valSamples.length,
      vocabularySize: this.vocab.size,
      confusionMatrix: {
        truePositives: tp,
        trueNegatives: tn,
        falsePositives: fp,
        falseNegatives: fn
      },
      topFraudTokens,
      topGenuineTokens,
      modelsUsed: [
        { name: 'Multinomial Naive Bayes', weight: 25, description: 'Laplace-smoothed unigram & bigram TF likelihood classifier.' },
        { name: 'Logistic Regression (L2)', weight: 35, description: 'Gradient-descent linear model on L2-normalized TF-IDF vectors.' },
        { name: 'Header & URL Heuristics', weight: 40, description: 'Domain lookalike edit-distance, TLS/URL forensics & banking rules.' }
      ],
      trainedAt: new Date().toISOString()
    };
  }

  public getMetrics(): ModelMetrics {
    return this.metrics!;
  }

  private computeHeuristicScore(senderName: string, senderEmail: string, subject: string, body: string): {
    score: number;
    redFlags: string[];
    positiveSignals: string[];
    urls: ExtractedUrl[];
  } {
    let score = 10;
    const redFlags: string[] = [];
    const positiveSignals: string[] = [];
    const domain = extractDomain(senderEmail);
    const fullText = `${subject}\n${body}`.toLowerCase();
    const urls = extractUrlsFromText(`${subject}\n${body}`);

    // 1. Domain & Brand Verification
    const spoof = detectSpoofedBrand(senderName, senderEmail, subject, body);
    if (spoof.isSpoofed && spoof.reason) {
      score += 36;
      redFlags.push(spoof.reason);
    } else if (spoof.isOfficialMatch) {
      score -= 14;
      positiveSignals.push(`Verified official banking sender domain (@${domain}).`);
    }

    if (domain && SUSPICIOUS_TLDS.some((tld) => domain.endsWith(tld))) {
      score += 22;
      redFlags.push(`Sender uses high-risk top-level domain (@${domain}).`);
    }
    if (domain && FREE_EMAIL_PROVIDERS.has(domain) && !spoof.isSpoofed) {
      score += 18;
      redFlags.push(`Financial communication originates from a free consumer mail provider (@${domain}).`);
    }

    // 2. URL Forensics
    const suspiciousUrls = urls.filter((u) => u.suspicious);
    if (suspiciousUrls.length > 0) {
      score += Math.min(34, suspiciousUrls.length * 24);
      for (const su of suspiciousUrls.slice(0, 3)) {
        redFlags.push(`Risky URL (${su.domain}): ${su.reasons[0]}.`);
      }
    } else if (urls.length > 0) {
      const allHttpsOfficial = urls.every((u) => u.protocol === 'https:' && KNOWN_BANK_DOMAINS.some((b) => isOfficialDomain(u.domain, b.domains)));
      if (allHttpsOfficial) {
        score -= 8;
        positiveSignals.push('Embedded links point strictly to official HTTPS banking domains.');
      }
    }

    // 3. Credential / OTP / PIN / CVV Solicitation
    const credMatches = [
      { re: /\b(enter|submit|provide|reply with|send us|share|confirm)\b.{0,45}\b(otp|one[- ]time password|cvv|atm pin|upi pin|netbanking password|password|routing number|ssn|card number)\b/i, msg: 'Requests sensitive credentials (OTP, PIN, CVV, or password) via email or link.' },
      { re: /\bapprove\b.{0,30}\bcollect request\b/i, msg: 'UPI collect-request refund lure detected (approving a collect request debits funds).' },
      { re: /\b(gift card|crypto|refundable.*fee|processing fee|upfront.*fee)\b/i, msg: 'Requests advance payment fee, gift card, or irreversible transfer method.' }
    ];
    for (const cm of credMatches) {
      if (cm.re.test(`${subject} ${body}`)) {
        score += 32;
        redFlags.push(cm.msg);
      }
    }

    // 4. Urgency, Fear & Threat Pressure
    const urgencyTerms = [
      'urgent', 'immediately', 'right now', 'within 24 hours', 'within 30 minutes',
      'within 15 minutes', 'within 1 hour', 'within 2 hours', 'permanently blocked',
      'account suspended', 'account blocked', 'final warning', 'last chance',
      'do not ignore', 'expires tonight', 'act immediately', 'legal action', 'permanent release', 'seizure'
    ];
    const matchedUrgency = urgencyTerms.filter((t) => fullText.includes(t));
    if (matchedUrgency.length >= 2) {
      score += 22;
      redFlags.push(`High-pressure urgency/fear language detected ("${matchedUrgency.slice(0, 3).join('", "')}").`);
    } else if (matchedUrgency.length === 1) {
      score += 10;
      redFlags.push(`Time-pressure phrasing detected ("${matchedUrgency[0]}").`);
    }

    // 5. Generic impersonation greeting
    if (/dear (valued )?(customer|user|account holder|cardholder)/i.test(body) && spoof.isSpoofed) {
      score += 8;
      redFlags.push('Uses generic greeting paired with unverified sender identity.');
    }

    // 6. Security awareness language found in legitimate banking emails
    if (/(never ask.*(otp|pin|cvv|password)|never share your otp|type .* in your browser|official .* app|report unauthorized)/i.test(body) && !spoof.isSpoofed) {
      score -= 10;
      positiveSignals.push('Contains standard anti-phishing guidance encouraging direct app/site access.');
    }

    if (positiveSignals.length === 0 && score < 35) {
      positiveSignals.push('No spoofed domains, risky links, or credential harvesting patterns detected.');
    }

    const clamped = Math.max(2, Math.min(98, Math.round(score)));
    return { score: clamped, redFlags, positiveSignals, urls };
  }

  private analyzeTransactionSecurity(
    subject: string,
    body: string,
    overallRiskScore: number,
    urls: ExtractedUrl[],
    amounts: Array<{ text: string; value: number; currency: string }>,
    refIds: string[]
  ): TransactionDetails {
    const fullText = `${subject} ${body}`;
    const lower = fullText.toLowerCase();

    let paymentRail: string | null = null;
    if (/\bupi|vpa|bhim|collect request\b/i.test(fullText)) paymentRail = 'UPI';
    else if (/\bwire transfer|domestic wire|international wire\b/i.test(fullText)) paymentRail = 'Wire Transfer';
    else if (/\bneft\b/i.test(fullText)) paymentRail = 'NEFT';
    else if (/\bimps\b/i.test(fullText)) paymentRail = 'IMPS';
    else if (/\brtgs\b/i.test(fullText)) paymentRail = 'RTGS';
    else if (/\bzelle\b/i.test(fullText)) paymentRail = 'Zelle';
    else if (/\bpaypal\b/i.test(fullText)) paymentRail = 'PayPal';
    else if (/\b(debit card|credit card|visa|mastercard|card ending|atm)\b/i.test(fullText)) paymentRail = 'Card Payment';
    else if (/\b(invoice|automatic debit|recurring payment)\b/i.test(fullText)) paymentRail = 'Auto-Debit / Invoice';

    const urgencyMatch = fullText.match(/\b(within\s+\d+\s+(?:minutes|hours|hrs)|tonight|today\s+at\s+\d+:\d+\s*(?:am|pm)?|tomorrow\s+\d+:\d+\s*(?:am|pm)?|in\s+24\s+hours)\b/i);
    const urgencyWindow = urgencyMatch ? urgencyMatch[0] : null;

    let merchantOrRecipient: string | null = null;
    const merchMatch = fullText.match(/(?:towards VPA|paid to|payment (?:of [^ ]+ )?to|from|to merchant)\s+([A-Za-z0-9@._&\s-]{3,38}?)(?:\.|,|\n|\s+on\s+|\s+via\s+|\s+at\s+)/i);
    if (merchMatch) {
      merchantOrRecipient = merchMatch[1].trim();
    }

    const primaryAmount = amounts[0] || null;
    const detected = Boolean(primaryAmount || paymentRail || refIds.length > 0);

    const anomalyIndicators: string[] = [];
    let txnRisk = Math.round(overallRiskScore * 0.65);

    if (primaryAmount) {
      const highThreshold = primaryAmount.currency === 'INR' ? 25000 : 1000;
      if (primaryAmount.value >= highThreshold) {
        txnRisk += 14;
        anomalyIndicators.push(`High-value transaction amount (${primaryAmount.text}) merits manual out-of-band confirmation.`);
      }
    }
    if (lower.includes('collect request') || (lower.includes('upi pin') && lower.includes('refund'))) {
      txnRisk += 28;
      anomalyIndicators.push('Collect-request / UPI PIN refund trap: legitimate refunds never require entering your PIN.');
    }
    if (lower.includes('unknown device') || lower.includes('moscow') || lower.includes('unverified recipient')) {
      txnRisk += 20;
      anomalyIndicators.push('References unknown login location or unverified transfer beneficiary.');
    }
    if (urgencyWindow) {
      txnRisk += 14;
      anomalyIndicators.push(`Pressures action inside a short deadline window ("${urgencyWindow}").`);
    }
    if (urls.some((u) => u.suspicious)) {
      txnRisk += 18;
      anomalyIndicators.push('Transaction verification or cancellation link points to an untrusted external domain.');
    }
    if (lower.includes('gift card') || lower.includes('processing fee') || lower.includes('crypto')) {
      txnRisk += 24;
      anomalyIndicators.push('Requests irreversible advance fee or non-banking settlement method.');
    }

    if (anomalyIndicators.length === 0) {
      anomalyIndicators.push('No immediate transaction anomalies identified in message content.');
    }

    const clampedTxnRisk = Math.max(0, Math.min(99, Math.round(txnRisk)));
    let riskLevel: TransactionDetails['riskLevel'] = 'Low';
    if (clampedTxnRisk >= 75) riskLevel = 'Critical';
    else if (clampedTxnRisk >= 55) riskLevel = 'High';
    else if (clampedTxnRisk >= 30) riskLevel = 'Medium';

    const verificationChecklist: string[] = [];
    if (riskLevel === 'Critical' || riskLevel === 'High') {
      verificationChecklist.push('Do not click any links or call phone numbers listed inside this email.');
      verificationChecklist.push('Open your official bank mobile app directly to verify whether any pending transaction exists.');
      verificationChecklist.push('Never enter your OTP, ATM PIN, UPI PIN, or CVV to cancel a transfer or receive a refund.');
      verificationChecklist.push('If you already clicked or submitted credentials, freeze your card immediately and change your banking password.');
    } else if (riskLevel === 'Medium') {
      verificationChecklist.push('Cross-check the transaction reference ID against your official banking statement.');
      verificationChecklist.push('Verify the sender domain matches your bank’s exact registered domain.');
      verificationChecklist.push('Navigate manually to the official website instead of following shortened or redirect links.');
    } else {
      verificationChecklist.push('Confirm the merchant/amount matches your recent activity inside your bank app.');
      verificationChecklist.push('Retain the transaction reference ID for bookkeeping and dispute tracking.');
    }

    return {
      detected,
      amountText: primaryAmount?.text || null,
      amountValue: primaryAmount?.value || null,
      currency: primaryAmount?.currency || null,
      paymentRail,
      merchantOrRecipient,
      referenceIds: refIds,
      urgencyWindow,
      riskLevel,
      riskScore: clampedTxnRisk,
      anomalyIndicators,
      verificationChecklist
    };
  }

  public analyzeEmail(input: {
    senderName?: string;
    senderEmail: string;
    subject: string;
    body: string;
    receivedDate?: string;
  }): FraudAnalysisResult {
    const senderEmail = (input.senderEmail || 'unknown@unknown').trim();
    const senderName = (input.senderName || '').trim() || senderEmail.split('@')[0];
    const senderDomain = extractDomain(senderEmail) || 'unknown';
    const subject = (input.subject || '').trim() || '(No Subject)';
    const body = (input.body || '').trim();
    const receivedDate = input.receivedDate || new Date().toISOString();

    const { nbProb, lrProb, topContributions } = this.predictRaw(senderEmail, subject, body);
    const heuristic = this.computeHeuristicScore(senderName, senderEmail, subject, body);

    const nbScore = Math.round(nbProb * 100);
    const lrScore = Math.round(lrProb * 100);
    const heurScore = heuristic.score;

    // Weighted ML ensemble (25% Naive Bayes + 35% Logistic Regression + 40% Heuristics)
    const ensembleScore = Math.max(
      1,
      Math.min(99, Math.round(nbScore * 0.25 + lrScore * 0.35 + heurScore * 0.40))
    );

    let verdict: FraudAnalysisResult['verdict'] = 'Genuine';
    if (ensembleScore >= 65) verdict = 'High-Risk Phishing';
    else if (ensembleScore >= 38) verdict = 'Suspicious';

    // Model agreement boosts confidence
    const spread = Math.max(nbScore, lrScore, heurScore) - Math.min(nbScore, lrScore, heurScore);
    const distanceFromBoundary = Math.abs(ensembleScore - 50);
    const confidence = Math.max(61, Math.min(99, Math.round(74 + distanceFromBoundary * 0.48 - spread * 0.12)));

    const { category, isBanking } = detectBankingCategory(subject, body);
    const refIds = extractReferenceIds(`${subject}\n${body}`);
    const amounts = extractMonetaryAmounts(`${subject}\n${body}`);
    const transactionDetails = this.analyzeTransactionSecurity(
      subject,
      body,
      ensembleScore,
      heuristic.urls,
      amounts,
      refIds
    );

    const recommendations: string[] = [];
    if (verdict === 'High-Risk Phishing') {
      recommendations.push('Do not click any embedded links, scan QR codes, or open attachments from this message.');
      recommendations.push('Report and quarantine this sender immediately inside your email client.');
      recommendations.push('Log in manually to your official banking app to verify your account security status.');
      recommendations.push('Never disclose OTP, ATM PIN, UPI PIN, CVV, or NetBanking passwords.');
    } else if (verdict === 'Suspicious') {
      recommendations.push('Treat this message with caution until verified directly through your bank’s official app.');
      recommendations.push('Verify the exact sender domain and check for subtle spelling substitutions.');
      recommendations.push('Contact customer care only using the phone number printed on the back of your card.');
    } else {
      recommendations.push('No strong phishing indicators found; verify unexpected charges inside your official app.');
      recommendations.push('Keep multi-factor authentication enabled on both your email and banking profiles.');
    }

    return {
      senderName,
      senderEmail,
      senderDomain,
      subject,
      body,
      receivedDate,
      bankingCategory: category,
      isBankingEmail: isBanking,
      riskScore: ensembleScore,
      verdict,
      confidence,
      mlBreakdown: {
        naiveBayesScore: nbScore,
        logisticRegressionScore: lrScore,
        heuristicScore: heurScore
      },
      extractedUrls: heuristic.urls,
      extractedRefIds: refIds,
      extractedAmounts: amounts.map((a) => a.text),
      redFlags: heuristic.redFlags,
      positiveSignals: heuristic.positiveSignals,
      topFeatures: topContributions,
      recommendations,
      transactionDetails
    };
  }
}

export const fraudMLEngine = new FraudMLEngine();

/**
 * Safely parses raw RFC-822 / .eml file content into structured sender/subject/date/body fields.
 * Never executes scripts or renders raw HTML.
 */
export function parseEmlContent(raw: string): {
  senderName: string;
  senderEmail: string;
  subject: string;
  receivedDate: string;
  body: string;
} {
  const normalized = raw.replace(/\r\n/g, '\n');
  const splitIdx = normalized.indexOf('\n\n');
  const headerBlock = splitIdx >= 0 ? normalized.slice(0, splitIdx) : '';
  let bodyBlock = splitIdx >= 0 ? normalized.slice(splitIdx + 2) : normalized;

  // Unfold multiline headers
  const unfolded = headerBlock.replace(/\n[ \t]+/g, ' ');
  const headers: Record<string, string> = {};
  for (const line of unfolded.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim().toLowerCase();
      const value = line.slice(colonIdx + 1).trim();
      if (!headers[key]) headers[key] = value;
    }
  }

  const fromRaw = headers['from'] || '';
  const emailMatch = fromRaw.match(/<([^>]+@[^>]+)>/);
  let senderEmail = emailMatch ? emailMatch[1].trim() : '';
  let senderName = emailMatch ? fromRaw.replace(emailMatch[0], '').replace(/^"|"$/g, '').trim() : '';
  if (!senderEmail && fromRaw.includes('@')) {
    const plainMatch = fromRaw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    senderEmail = plainMatch ? plainMatch[0] : fromRaw;
    senderName = senderEmail.split('@')[0];
  }

  const subject = headers['subject'] || 'Uploaded Email Investigation';
  let receivedDate = new Date().toISOString();
  if (headers['date']) {
    const parsed = Date.parse(headers['date']);
    if (!Number.isNaN(parsed)) receivedDate = new Date(parsed).toISOString();
  }

  // Strip HTML tags safely if multipart/HTML email
  if (/<html|<body|<div|<p|<a\s/i.test(bodyBlock)) {
    bodyBlock = bodyBlock
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/div>|<\/tr>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return {
    senderName: senderName || 'Email Sender',
    senderEmail: senderEmail || 'unknown@sender.local',
    subject,
    receivedDate,
    body: bodyBlock.slice(0, 15000)
  };
}
