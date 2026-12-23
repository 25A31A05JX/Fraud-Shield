export interface SampleBankingEmail {
  id: string;
  label: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  receivedDate: string;
  expectedHint: 'Genuine' | 'Suspicious' | 'High-Risk Phishing';
  category: string;
  body: string;
}

export const SAMPLE_BANKING_EMAILS: SampleBankingEmail[] = [
  {
    id: 'SMP-101',
    label: 'HDFC Debit Alert (Genuine)',
    senderName: 'HDFC Bank Alerts',
    senderEmail: 'alerts@hdfcbank.com',
    subject: 'Rs. 2,450.00 debited from A/C XX4821 via UPI',
    receivedDate: '2026-12-22T09:14:00Z',
    expectedHint: 'Genuine',
    category: 'Debit and Credit Alert',
    body: `Dear Customer,

Rs. 2,450.00 has been debited from your HDFC Bank Savings Account ending in XX4821 on 22-Dec-2026 at 09:13 IST towards VPA freshmart.grocery@okaxis.

UPI Transaction Reference No: 635609184722
Available Balance: Rs. 84,312.50

If you have not authorized this transaction, please report immediately through the official HDFC Bank MobileBanking app or call our 24-hour customer care number printed on the back of your debit card.

Note: HDFC Bank will never ask you for your OTP, PIN, CVV, or NetBanking password via email, SMS, or phone.

Warm regards,
HDFC Bank Alert Service`
  },
  {
    id: 'SMP-102',
    label: 'KYC Suspension Scam (Phishing)',
    senderName: 'HDFC Bank KYC Desk',
    senderEmail: 'kyc-update@hdfcbank-secure-verify.xyz',
    subject: 'URGENT: Your Account XX4821 Will Be Blocked in 24 Hours - Complete KYC Now',
    receivedDate: '2026-12-22T11:42:00Z',
    expectedHint: 'High-Risk Phishing',
    category: 'Bank KYC Notification',
    body: `Dear Valued Account Holder,

Your bank KYC verification has EXPIRED today. As per urgent compliance notice, your savings account XX4821 and debit card will be PERMANENTLY BLOCKED within 24 hours if you do not re-verify immediately.

Click the link below immediately to update your PAN, Aadhaar, NetBanking password, and ATM PIN to avoid account suspension and penalty fee of Rs. 5,000:
http://hdfcbank-secure-verify.xyz/kyc/login-update?ref=KYC992817

Reference ID: KYC-992817-URG

Do not ignore this warning. Act immediately to keep your funds accessible.

KYC Compliance Department`
  },
  {
    id: 'SMP-103',
    label: 'Chase Statement Ready (Genuine)',
    senderName: 'Chase Online',
    senderEmail: 'no.reply.alerts@chase.com',
    subject: 'Your December monthly bank statement is ready',
    receivedDate: '2026-12-21T16:30:00Z',
    expectedHint: 'Genuine',
    category: 'Bank Account Notification',
    body: `Hello,

Your monthly account statement for Chase Total Checking (...7104) covering November 21 to December 20, 2026 is now available.

Statement Reference: CHASE-STMT-202612-7104
Closing Balance: $12,840.15

To view your statement, sign in directly through the official Chase Mobile app or by typing https://www.chase.com in your browser. We do not include clickable sign-in forms inside monthly statement notifications.

If you have questions about your statement, message us securely through the Message Center inside your signed-in account.

Thank you for banking with Chase.`
  },
  {
    id: 'SMP-104',
    label: 'Unusual Wire Login Alert (Phishing)',
    senderName: 'Chase Fraud Protection',
    senderEmail: 'security@chasse-alert-support.top',
    subject: 'Action Required: $4,890.00 Wire Transfer Initiated from Unknown Device',
    receivedDate: '2026-12-22T14:08:00Z',
    expectedHint: 'High-Risk Phishing',
    category: 'Suspicious Login Notification',
    body: `IMMEDIATE SECURITY ALERT

We detected a suspicious login to your Chase Online Banking profile from Moscow, Russia and a pending outgoing wire transfer of $4,890.00 to an unverified recipient.

Transaction Reference: TXN-88412093
Pending Amount: $4,890.00
Time Remaining to Cancel: 30 minutes

If you did NOT authorize this transfer, click here RIGHT NOW to cancel and confirm your identity using your card number, CVV, and one-time verification code (OTP):
http://192.46.210.44/chase-cancel-wire/verify

Failure to confirm within 30 minutes will result in permanent release of funds.

Chase Security Team`
  },
  {
    id: 'SMP-105',
    label: 'UPI Collect Refund Trap (Phishing)',
    senderName: 'BHIM UPI Refund Center',
    senderEmail: 'refunds.desk@gmail.com',
    subject: 'Congratulations! You Received Rs. 15,000 Cashback Refund - Claim Fast',
    receivedDate: '2026-12-22T08:05:00Z',
    expectedHint: 'High-Risk Phishing',
    category: 'UPI Transaction',
    body: `Dear Customer,

You have an unclaimed UPI cashback refund of Rs. 15,000.00 credited by mistake to your account!

To accept this instant refund into your bank account, approve the pending UPI collect request and enter your 6-digit UPI PIN immediately on the verification portal:
https://bit.ly/upi-claim-15000-fast

UPI Ref ID: UPI-RFD-550192
Expiry: Today at 6:00 PM

Hurry! Unclaimed refunds will expire permanently tonight.

UPI Settlement Desk`
  },
  {
    id: 'SMP-106',
    label: 'ICICI NEFT Transfer Receipt (Genuine)',
    senderName: 'ICICI Bank',
    senderEmail: 'alerts@icicibank.com',
    subject: 'NEFT credit confirmation: Rs. 62,500.00 received',
    receivedDate: '2026-12-20T12:22:00Z',
    expectedHint: 'Genuine',
    category: 'Money Transfer',
    body: `Dear Customer,

An amount of Rs. 62,500.00 has been credited to your ICICI Bank Account XX9302 via NEFT from NORTHSTAR TECHNOLOGIES PVT LTD.

UTR / Transaction Reference: ICICN20261220491028
Value Date: 20-Dec-2026

You may review the transaction history inside the official iMobile Pay app at https://www.icicibank.com.

Sincerely,
ICICI Bank Customer Care`
  },
  {
    id: 'SMP-107',
    label: 'Credit Card Reward Offer (Suspicious)',
    senderName: 'Citibank Rewards Team',
    senderEmail: 'rewards@citi-points-portal.info',
    subject: 'Reminder: 18,500 Reward Points Expiring Tonight - Redeem Gift Voucher',
    receivedDate: '2026-12-21T19:45:00Z',
    expectedHint: 'Suspicious',
    category: 'Loan and Credit Card Notification',
    body: `Dear Cardholder,

Your accumulated 18,500 credit card reward points worth $185.00 are set to expire tonight at midnight.

Visit our redemption desk to convert your points into an Amazon or Apple voucher by confirming your card expiry date and billing ZIP code:
https://citi-points-portal.info/redeem/voucher

Reference: RWD-384910

Thank you for being a loyal cardholder.
Rewards Administration`
  },
  {
    id: 'SMP-108',
    label: 'PayPal Payment Receipt (Genuine)',
    senderName: 'PayPal Service',
    senderEmail: 'service@paypal.com',
    subject: 'Receipt for your payment of $149.00 to CloudDocs Software',
    receivedDate: '2026-12-19T17:12:00Z',
    expectedHint: 'Genuine',
    category: 'Payment Confirmation',
    body: `Hello,

You sent a payment of $149.00 USD to CloudDocs Software Inc.

Transaction ID: 7KD92014LS830129M
Payment Method: Visa ending in 3419
Date: December 19, 2026

This charge will appear on your card statement as PAYPAL *CLOUDDOCS. To view complete details or request a refund, log in directly at https://www.paypal.com.

Thank you for using PayPal.`
  },
  {
    id: 'SMP-109',
    label: 'Account Login OTP Notice (Genuine)',
    senderName: 'SBI Security Alerts',
    senderEmail: 'no-reply@sbi.co.in',
    subject: 'One-Time Password (OTP) notification for NetBanking login',
    receivedDate: '2026-12-21T10:02:00Z',
    expectedHint: 'Genuine',
    category: 'OTP Notification',
    body: `Dear Customer,

A login attempt to your OnlineSBI account was initiated from your registered browser on 21-Dec-2026 at 15:32 IST.

Reference ID: SBI-AUTH-772814

For security, your actual OTP is sent strictly to your registered mobile number via SMS. If you did not initiate this request, immediately change your password via https://www.onlinesbi.sbi and contact your branch.

Never share your OTP with anyone, including bank representatives.

State Bank of India`
  },
  {
    id: 'SMP-110',
    label: 'Instant Loan Approval (Suspicious)',
    senderName: 'QuickBank Financial Services',
    senderEmail: 'approvals@fast-loan-disburse.click',
    subject: 'Pre-Approved Personal Loan of $25,000 at 1.9% APR - Pay Processing Fee',
    receivedDate: '2026-12-20T07:50:00Z',
    expectedHint: 'High-Risk Phishing',
    category: 'Loan and Credit Card Notification',
    body: `Congratulations!

Your instant personal loan of $25,000.00 has been pre-approved with zero credit score check and 1.9% APR fixed interest.

To release funds within 15 minutes, transfer a refundable security processing fee of $195.00 via wire or gift card and submit your online banking credentials here:
https://fast-loan-disburse.click/instant-release

Application Reference: LN-902184

Offer valid for the next 2 hours only. Reply with your full bank account number and routing code today.`
  },
  {
    id: 'SMP-111',
    label: 'Card Payment Request (Suspicious)',
    senderName: 'Billing Verification Desk',
    senderEmail: 'billing@merchant-invoice-pay.co',
    subject: 'Overdue Invoice #INV-4092 - $680.00 Automatic Debit Pending',
    receivedDate: '2026-12-18T13:18:00Z',
    expectedHint: 'Suspicious',
    category: 'Payment Request',
    body: `Hello,

Your scheduled recurring payment request of $680.00 USD for annual protection renewal is pending confirmation.

Invoice Reference: INV-4092-RENEW
Scheduled Debit: Tomorrow 08:00 AM

If you wish to dispute or cancel this upcoming debit before settlement, review the payment details at:
https://tinyurl.com/dispute-inv-4092

Thank you,
Accounts Payable Desk`
  },
  {
    id: 'SMP-112',
    label: 'Bank Security Notice (Genuine)',
    senderName: 'Bank of America',
    senderEmail: 'onlinebanking@ealerts.bankofamerica.com',
    subject: 'Security alert: New trusted device added to your profile',
    receivedDate: '2026-12-17T20:10:00Z',
    expectedHint: 'Genuine',
    category: 'Account Security Alert',
    body: `Hello,

We are writing to confirm that a new mobile device (Chrome on macOS) was added as a recognized device on your Bank of America Online Banking profile on December 17, 2026.

Event Reference: BOA-SEC-519022

No action is needed if you recognize this activity. If you did not add this device, please open the official Bank of America app or visit https://www.bankofamerica.com directly to update your password and review recent sign-ins.

We never ask you to verify sensitive credentials through email links.

Bank of America Security Center`
  }
];
