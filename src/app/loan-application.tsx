import { GlassView } from 'expo-glass-effect';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, BackHandler, KeyboardAvoidingView, Modal,
  Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { submitLoanApplication } from '@/services/api';
import { Spacing } from '@/constants/theme';

// ── Design tokens ──────────────────────────────────────────────────────────
const PRIMARY   = '#1FBF9C';
const PRIMARY_DARK = '#001D47';
const BG        = '#FFFFFF';
const TEXT      = '#001D47';
const TEXT_SUB  = '#666666';
const GLASS_BG  = '#FFFFFF';
const GLASS_BD  = 'rgba(31,191,156,0.15)';
const INPUT_BG  = '#E8F9F6';
const INPUT_BD  = 'rgba(31,191,156,0.30)';

const INTEREST_PA = 18;
const MONTHLY_R   = INTEREST_PA / 12 / 100;
const TENURES     = [6, 12, 18, 24, 36];
const MIN_LOAN    = 10000;
const DOC_CHARGES = 250;
const PLATFORM_FEE = 150;
const OTHER_CHARGES = 50;

function fmt(n: number) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
function emi(p: number, n: number) {
  if (!p || !n) return 0;
  const r = MONTHLY_R, f = Math.pow(1 + r, n);
  return (p * r * f) / (f - 1);
}

function Row({ label, value, accent, bold, sub }: { label: string; value: string; accent?: boolean; bold?: boolean; sub?: string }) {
  return (
    <View style={row.wrap}>
      <View style={{ flex: 1 }}>
        <Text style={[row.label, { color: accent ? '#E67E22' : TEXT, fontWeight: accent ? '600' : '400' }]}>{label}</Text>
        {sub ? <Text style={{ fontSize: 10, color: TEXT_SUB, marginTop: 1 }}>{sub}</Text> : null}
      </View>
      <Text style={[row.value, { color: bold ? PRIMARY : TEXT_SUB, fontWeight: bold ? '700' : '500' }]}>{value}</Text>
    </View>
  );
}
const row = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 13 },
  value: { fontSize: 13 },
});

export default function LoanApplicationScreen() {
  const router = useRouter();
  const auth   = useAuth();

  const [amountStr, setAmountStr] = useState('');
  const [tenure, setTenure]       = useState(12);
  const [tcAccepted, setTc]       = useState(false);
  const [loading, setLoading]     = useState(false);
  const [errors, setErrors]       = useState<{ amount?: string; tc?: string }>({});
  const [showTCModal, setShowTCModal] = useState(false);
  const [showEMIInfo, setShowEMIInfo] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const amount    = parseInt(amountStr.replace(/[^0-9]/g, ''), 10) || 0;
  const docCharges = amount > 0 ? DOC_CHARGES : 0;
  const platformFee = amount > 0 ? PLATFORM_FEE : 0;
  const otherCharges = amount > 0 ? OTHER_CHARGES : 0;
  const totalLoanAmount = useMemo(() => amount + docCharges + platformFee + otherCharges, [amount]);
  const monthlyEmi = useMemo(() => emi(totalLoanAmount, tenure), [totalLoanAmount, tenure]);
  const interest   = useMemo(() => Math.max(0, monthlyEmi * tenure - totalLoanAmount), [monthlyEmi, tenure, totalLoanAmount]);

  // Android back-press confirmation
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('Leave Application?', 'Your progress will be lost.', [
        { text: 'Stay', style: 'cancel' },
        { text: 'Leave', style: 'destructive', onPress: () => router.replace('/login' as never) },
      ]);
      return true;
    });
    return () => sub.remove();
  }, []);

  const handleSubmit = useCallback(() => {
    setShowConfirmDialog(true);
  }, []);

  const handleConfirmSubmit = useCallback(async () => {
    setShowConfirmDialog(false);
    setLoading(true);
    try {
      const totalCharges = docCharges + platformFee + otherCharges;
      const res = await submitLoanApplication({ phone: auth.phone, companyId: auth.companyId,
        employeeId: auth.employeeId, loanAmount: amount, tenure, emi: Math.round(monthlyEmi), documentationFees: Math.round(totalCharges) });
      if (res.success && res.applicationId) {
        auth.setApplicationId(res.applicationId, amount, tenure, Math.round(monthlyEmi));
        router.replace('/success' as never);
      } else {
        setLoading(false);
        Alert.alert('Error', res.message || 'Submission failed.');
      }
    } catch {
      setLoading(false);
      Alert.alert('Error', 'Network error. Please try again.');
    }
  }, [amount, tenure, monthlyEmi, docCharges, platformFee, otherCharges, auth, router]);

  return (
    <View style={s.root}>
      <View style={s.bgGrad} />
      <View style={s.blob1} />
      <View style={s.blob2} />

      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex}>
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            {/* Header */}
            <View style={s.header}>
              <Text style={s.headerGreeting}>Hello, {auth.employeeName?.split(' ')[0]} 👋</Text>
            </View>

            {/* Employee card */}
            <GlassView glassEffectStyle="regular" colorScheme="light"
              style={[s.empCard, { backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}
            >
              <View style={s.avatar}>
                <Text style={s.avatarLetter}>{auth.employeeName?.[0] ?? 'U'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.empName}>{auth.employeeName}</Text>
                <Text style={s.empSub}>{auth.employeeDesignation}</Text>
                <Text style={s.empSub}>{auth.companyName}  •  ID: {auth.employeeId}</Text>
              </View>
              <View style={s.eligBadge}>
                <Text style={s.eligLabel}>MAX</Text>
                <Text style={s.eligValue}>{fmt(auth.loanEligibility)}</Text>
              </View>
            </GlassView>

            {/* Loan details card */}
            <GlassView glassEffectStyle="regular" colorScheme="light"
              style={[s.card, { backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}
            >
              <Text style={s.cardTitle}>💰 Loan Details</Text>

              {/* Amount */}
              <View style={s.field}>
                <Text style={s.fieldLabel}>Loan Amount</Text>
                <View style={[s.amountRow, { borderColor: errors.amount ? '#FF6B6B' : INPUT_BD }]}>
                  <Text style={s.rupeeSign}>₹</Text>
                  <TextInput
                    style={s.amountInput}
                    placeholder="Enter amount (min ₹10,000)"
                    placeholderTextColor="rgba(0,0,0,0.35)"
                    keyboardType="number-pad" selectionColor={PRIMARY}
                    value={amountStr}
                    onChangeText={v => { setAmountStr(v.replace(/[^0-9]/g, '')); setErrors(e => ({ ...e, amount: undefined })); }}
                  />
                </View>
                {amount > 0 && <Text style={s.amountFmt}>{fmt(amount)}</Text>}
                {errors.amount && <Text style={s.errTxt}>{errors.amount}</Text>}
              </View>

              {/* Tenure chips */}
              <View style={s.field}>
                <Text style={s.fieldLabel}>EMI Tenure</Text>
                <View style={s.tenureRow}>
                  {TENURES.map(t => (
                    <Pressable key={t}
                      style={[s.tenureChip, tenure === t ? s.tenureChipActive : s.tenureChipInactive]}
                      onPress={() => setTenure(t)}
                    >
                      <Text style={[s.tenureNum, { color: tenure === t ? '#fff' : TEXT_SUB }]}>{t}</Text>
                      <Text style={[s.tenureMo, { color: tenure === t ? 'rgba(255,255,255,0.7)' : TEXT_SUB }]}>mo</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </GlassView>

            {/* EMI breakdown card */}
            <GlassView glassEffectStyle="regular" colorScheme="light"
              style={[s.card, { backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}
            >
              <Text style={s.cardTitle}>📊 EMI Breakdown</Text>

              <View style={s.emiSpotlight}>
                <View style={s.emiHeader}>
                  <Text style={s.emiLabel}>Monthly EMI</Text>
                  <Pressable onPress={() => setShowEMIInfo(true)} style={s.infoIconBtn}>
                    <Text style={s.infoIcon}>ℹ️</Text>
                  </Pressable>
                </View>
                <Text style={s.emiValue}>{amount > 100 ? fmt(monthlyEmi) : '—'}</Text>
                {amount > 100 && <Text style={s.emiSub}>per month for {tenure} months</Text>}
              </View>

              <View style={s.rateNote}>
                <Text style={{ color: TEXT_SUB, fontSize: 12, lineHeight: 18 }}>
                  📌 <Text style={{ color: TEXT, fontWeight: '600' }}>{INTEREST_PA}% p.a.</Text> reducing balance  •  Doc fees deducted at disbursal
                </Text>
              </View>
            </GlassView>

            {/* T&C card */}
            <GlassView glassEffectStyle="regular" colorScheme="light"
              style={[s.card, { backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}
            >
              <Pressable style={s.tcRow}
                onPress={() => { setTc(v => !v); setErrors(e => ({ ...e, tc: undefined })); }}
              >
                <View style={[s.checkbox, { backgroundColor: tcAccepted ? PRIMARY : 'transparent',
                  borderColor: errors.tc ? '#E74C3C' : tcAccepted ? PRIMARY : INPUT_BD }]}>
                  {tcAccepted && <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>✓</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.tcLabel}>I have read and accept the</Text>
                  <Pressable onPress={() => setShowTCModal(true)}>
                    <Text style={s.tcLink}>Terms & Conditions</Text>
                  </Pressable>
                </View>
              </Pressable>
              {errors.tc && <Text style={s.errTxt}>{errors.tc}</Text>}
            </GlassView>

            {/* Submit */}
            <View style={s.submitWrap}>
              <Pressable style={[s.submitBtn, { opacity: loading ? 0.75 : 1 }]}
                onPress={handleSubmit} disabled={loading}
              >
                {loading
                  ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <ActivityIndicator color="#fff" size="small" />
                      <Text style={s.submitTxt}>Submitting…</Text>
                    </View>
                  : <Text style={s.submitTxt}>Submit Application 🚀</Text>
                }
              </Pressable>
              <Text style={s.submitNote}>Reviewed within 24–48 business hours</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* T&C Modal */}
      <Modal
        visible={showTCModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTCModal(false)}
      >
        <SafeAreaView style={s.modalContainer}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Terms & Conditions</Text>
            <Pressable onPress={() => setShowTCModal(false)} style={s.modalCloseBtn}>
              <Text style={s.modalCloseIcon}>✕</Text>
            </Pressable>
          </View>
          <ScrollView style={s.modalContent} showsVerticalScrollIndicator={false}>
            <Text style={s.tcFullText}>
              {`By submitting this loan application, I hereby confirm and agree to the following terms and conditions:\n\n`}
              {`1. ACCURACY OF INFORMATION\nAll information provided in this application is accurate, true, and complete to the best of my knowledge. I take full responsibility for any inaccuracies or omissions.\n\n`}
              {`2. EMPLOYMENT VERIFICATION\nI authorize the lender to verify my employment status directly with my employer and to conduct credit checks with relevant credit bureaus.\n\n`}
              {`3. LOAN REPAYMENT\nI agree to repay the loan amount in equal monthly Equated Monthly Installments (EMI) as per the agreed schedule. Failure to pay on the due date may result in penalty charges.\n\n`}
              {`4. INTEREST RATE\nI accept the interest rate of ${INTEREST_PA}% per annum (p.a.) on a reducing balance basis. The interest rate may vary based on the loan amount and tenure.\n\n`}
              {`5. DOCUMENTATION & PROCESSING FEES\nDocumentation and processing fees are non-refundable once the application is submitted. These fees will be deducted from the loan amount at the time of disbursement.\n\n`}
              {`6. CREDIT ASSESSMENT\nThe lender reserves the right to adjust the final loan amount or tenure based on the credit assessment and eligibility criteria.\n\n`}
              {`7. PENALTIES & CHARGES\nLate payment charges, prepayment penalties (if applicable), and other charges will be as per the lender's policy communicated separately.\n\n`}
              {`8. DATA PRIVACY\nAll personal and financial information will be kept confidential and used only for loan processing and regulatory compliance.\n\n`}
              {`9. STATUTORY COMPLIANCE\nThis loan is subject to applicable laws, regulations, and guidelines of the Reserve Bank of India (RBI) and other regulatory authorities.\n\n`}
              {`10. ACCEPTANCE\nBy checking the Terms & Conditions checkbox, I confirm that I have read, understood, and agree to all the terms and conditions mentioned above.`}
            </Text>
          </ScrollView>
          <Pressable style={s.modalAcceptBtn} onPress={() => setShowTCModal(false)}>
            <Text style={s.modalAcceptBtnText}>Close</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>

      {/* EMI Info Modal */}
      <Modal
        visible={showEMIInfo && amount > 100}
        transparent
        animationType="fade"
        onRequestClose={() => setShowEMIInfo(false)}
      >
        <View style={s.emiModalOverlay}>
          <Pressable
            style={s.emiModalBackdrop}
            onPress={() => setShowEMIInfo(false)}
          />
          <View style={s.emiModalBox}>
            <View style={s.emiModalContent}>
              <Text style={s.emiModalTitle}>EMI Breakdown</Text>

              <View style={s.emiModalItem}>
                <Text style={s.emiModalLabel}>Principal Amount</Text>
                <Text style={s.emiModalValue}>{fmt(amount)}</Text>
              </View>

              <View style={s.emiModalDivider} />

              <View style={s.emiModalItem}>
                <Text style={s.emiModalLabel}>Doc Charges</Text>
                <Text style={s.emiModalValue}>{fmt(docCharges)}</Text>
              </View>

              <View style={s.emiModalDivider} />

              <View style={s.emiModalItem}>
                <Text style={s.emiModalLabel}>Platform Fee</Text>
                <Text style={s.emiModalValue}>{fmt(platformFee)}</Text>
              </View>

              <View style={s.emiModalDivider} />

              <View style={s.emiModalItem}>
                <Text style={s.emiModalLabel}>Other Charges</Text>
                <Text style={s.emiModalValue}>{fmt(otherCharges)}</Text>
              </View>

              <View style={s.emiModalDivider} />

              <View style={s.emiModalItem}>
                <Text style={s.emiModalLabel}>Total Interest Charges <Text style={{ fontSize: 11, color: TEXT_SUB }}>({INTEREST_PA}% p.a.)</Text></Text>
                <Text style={[s.emiModalValue, { color: '#E67E22' }]}>{fmt(interest)}</Text>
              </View>

              <Pressable
                style={s.emiModalButton}
                onPress={() => setShowEMIInfo(false)}
              >
                <Text style={s.emiModalButtonText}>Got it</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirmation Dialog */}
      <Modal
        visible={showConfirmDialog}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmDialog(false)}
      >
        <View style={s.confirmOverlay}>
          <Pressable
            style={s.confirmBackdrop}
            onPress={() => setShowConfirmDialog(false)}
          />
          <View style={s.confirmBox}>
            <Text style={s.confirmTitle}>Confirm Submission</Text>
            <Text style={s.confirmMessage}>
              Please review your loan application details before submitting. You can't change them after submission.
            </Text>

            <View style={s.confirmDetailsBox}>
              <View style={s.confirmDetailRow}>
                <Text style={s.confirmDetailLabel}>Loan Amount</Text>
                <Text style={s.confirmDetailValue}>{fmt(amount)}</Text>
              </View>
              <View style={s.confirmDetailDivider} />
              <View style={s.confirmDetailRow}>
                <Text style={s.confirmDetailLabel}>Monthly EMI</Text>
                <Text style={s.confirmDetailValue}>{fmt(monthlyEmi)}</Text>
              </View>
              <View style={s.confirmDetailDivider} />
              <View style={s.confirmDetailRow}>
                <Text style={s.confirmDetailLabel}>Tenure</Text>
                <Text style={s.confirmDetailValue}>{tenure} months</Text>
              </View>
            </View>

            <View style={s.confirmButtonRow}>
              <Pressable
                style={[s.confirmBtn, s.confirmBtnCancel]}
                onPress={() => setShowConfirmDialog(false)}
                disabled={loading}
              >
                <Text style={s.confirmBtnCancelText}>No, Cancel</Text>
              </Pressable>
              <Pressable
                style={[s.confirmBtn, s.confirmBtnConfirm, { opacity: loading ? 0.7 : 1 }]}
                onPress={handleConfirmSubmit}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={s.confirmBtnConfirmText}>Yes, Submit</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  bgGrad: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFFFFF',
  },
  blob1: { position: 'absolute', width: 400, height: 400, borderRadius: 200, backgroundColor: PRIMARY, opacity: 0.03, top: -120, right: -120 },
  blob2: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: PRIMARY_DARK, opacity: 0.02, bottom: 200, left: -100 },
  safe: { flex: 1 }, flex: { flex: 1 },
  scroll: { paddingBottom: 52 },
  // Header
  header: { backgroundColor: 'rgba(31,191,156,0.08)', borderBottomWidth: 1, borderBottomColor: 'rgba(31,191,156,0.15)', paddingHorizontal: Spacing.three, paddingTop: Spacing.two, paddingBottom: Spacing.four },
  progressTrack: { height: 3, backgroundColor: 'rgba(31,191,156,0.2)', borderRadius: 2, marginBottom: Spacing.two, overflow: 'hidden' },
  progressFill: { height: 3, width: '100%', borderRadius: 2, backgroundColor: PRIMARY, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 4 },
  headerStep: { color: TEXT_SUB, fontSize: 12, marginBottom: 4 },
  headerGreeting: { color: TEXT, fontSize: 24, fontWeight: '700' },
  // Employee card
  empCard: { flexDirection: 'row', alignItems: 'center', margin: Spacing.three, borderRadius: 16, padding: Spacing.three, borderWidth: 1, gap: Spacing.two, overflow: 'hidden',
    backgroundColor: '#F8FAFB', borderColor: INPUT_BD, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: PRIMARY,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #1FBF9C 0%, #158A73 100%)' },
  avatarLetter: { color: '#fff', fontSize: 22, fontWeight: '700' },
  empName: { fontSize: 15, fontWeight: '700', color: TEXT },
  empSub: { fontSize: 12, color: TEXT_SUB, marginTop: 2 },
  eligBadge: { alignItems: 'center', paddingHorizontal: Spacing.two, paddingVertical: Spacing.one, borderRadius: 8, borderWidth: 1.5, borderColor: PRIMARY, backgroundColor: INPUT_BG },
  eligLabel: { color: PRIMARY, fontSize: 10, fontWeight: '700' },
  eligValue: { color: PRIMARY, fontSize: 13, fontWeight: '800', marginTop: 1 },
  // Card
  card: { marginHorizontal: Spacing.three, marginBottom: Spacing.three, borderRadius: 16, padding: Spacing.four, borderWidth: 1, gap: Spacing.three, overflow: 'hidden',
    backgroundColor: '#F8FAFB', borderColor: INPUT_BD, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: TEXT },
  field: { gap: Spacing.one },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: TEXT },
  amountRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: INPUT_BG, borderWidth: 1.5, borderRadius: 12, borderColor: INPUT_BD, paddingLeft: Spacing.three },
  rupeeSign: { fontSize: 16, fontWeight: '700', color: TEXT, paddingRight: 4 },
  amountInput: { flex: 1, fontSize: 14, color: TEXT, paddingVertical: Platform.select({ ios: 12, android: 10 }) ?? 12 },
  amountFmt: { fontSize: 12, fontWeight: '600', color: PRIMARY, textAlign: 'right' },
  tenureRow: { flexDirection: 'row', gap: Spacing.two },
  tenureChip: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, minWidth: 50 },
  tenureChipActive: { borderColor: PRIMARY, backgroundColor: 'rgba(31,191,156,0.1)' },
  tenureChipInactive: { borderColor: INPUT_BD, backgroundColor: '#fff' },
  tenureNum: { fontSize: 16, fontWeight: '800', color: TEXT },
  tenureMo: { fontSize: 10, marginTop: 2, color: TEXT_SUB },
  // EMI
  emiSpotlight: { alignItems: 'center', borderRadius: 12, padding: Spacing.three, borderWidth: 1, borderColor: INPUT_BD, backgroundColor: 'rgba(31,191,156,0.05)' },
  emiHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: 4 },
  emiLabel: { color: TEXT_SUB, fontSize: 12 },
  infoIconBtn: { padding: Spacing.one },
  infoIcon: { fontSize: 16 },
  emiValue: { color: PRIMARY, fontSize: 32, fontWeight: '800' },
  emiSub: { color: TEXT_SUB, fontSize: 11, marginTop: 4 },
  breakdownList: { gap: Spacing.three },
  divider: { height: 1, backgroundColor: INPUT_BD },
  rateNote: { backgroundColor: 'rgba(31,191,156,0.06)', borderRadius: 10, padding: Spacing.two, borderWidth: 1, borderColor: INPUT_BD },
  // T&C
  tcRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two, marginTop: Spacing.one },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 1.5, borderColor: INPUT_BD, alignItems: 'center', justifyContent: 'center', marginTop: 2, flexShrink: 0 },
  tcLabel: { fontSize: 13, color: TEXT, lineHeight: 19 },
  tcLink: { color: PRIMARY, fontSize: 13, fontWeight: '700', textDecorationLine: 'underline' },
  errTxt: { color: '#E74C3C', fontSize: 12, marginTop: Spacing.one },
  // Modal
  modalContainer: { flex: 1, backgroundColor: BG },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.three, paddingVertical: Spacing.three, borderBottomWidth: 1, borderBottomColor: INPUT_BD },
  modalTitle: { fontSize: 18, fontWeight: '700', color: TEXT },
  modalCloseBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  modalCloseIcon: { fontSize: 24, color: TEXT },
  modalContent: { flex: 1, paddingHorizontal: Spacing.three, paddingVertical: Spacing.three },
  tcFullText: { fontSize: 13, color: TEXT, lineHeight: 21, marginBottom: Spacing.three },
  modalAcceptBtn: { backgroundColor: PRIMARY_DARK, paddingVertical: Spacing.three, marginHorizontal: Spacing.three, marginBottom: Spacing.three, borderRadius: 12, alignItems: 'center' },
  modalAcceptBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  // Submit
  submitWrap: { paddingHorizontal: Spacing.three, gap: Spacing.two, marginTop: Spacing.two },
  submitBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: PRIMARY_DARK,
    backgroundColor: PRIMARY_DARK, shadowColor: PRIMARY_DARK, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
  },
  submitTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
  submitNote: { textAlign: 'center', fontSize: 11, color: TEXT_SUB },
  // EMI Modal
  emiModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  emiModalBackdrop: { ...StyleSheet.absoluteFill },
  emiModalBox: { backgroundColor: BG, borderRadius: 16, paddingVertical: Spacing.four, width: '85%', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 12 },
  emiModalContent: { paddingHorizontal: Spacing.four, gap: Spacing.one, overflow: 'hidden' },
  emiModalTitle: { fontSize: 16, fontWeight: '700', color: TEXT, marginBottom: Spacing.two },
  emiModalItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.one },
  emiModalLabel: { fontSize: 12, color: TEXT, fontWeight: '500' },
  emiModalValue: { fontSize: 16, color: PRIMARY, fontWeight: '700' },
  emiModalDivider: { height: 1, backgroundColor: INPUT_BD, width: '100%' },
  emiModalButton: { backgroundColor: PRIMARY_DARK, paddingVertical: Spacing.three, borderRadius: 12, alignItems: 'center', marginTop: Spacing.three, marginHorizontal: 0, width: '100%' },
  emiModalButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  // Confirmation Dialog
  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  confirmBackdrop: { ...StyleSheet.absoluteFill },
  confirmBox: { backgroundColor: BG, borderRadius: 20, paddingHorizontal: Spacing.four, paddingVertical: Spacing.four, width: '85%', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 16 },
  confirmTitle: { fontSize: 20, fontWeight: '800', color: TEXT, marginBottom: Spacing.two, textAlign: 'center' },
  confirmMessage: { fontSize: 13, color: TEXT_SUB, textAlign: 'center', lineHeight: 20, marginBottom: Spacing.three },
  confirmDetailsBox: { backgroundColor: 'rgba(31,191,156,0.08)', borderRadius: 12, paddingHorizontal: Spacing.three, paddingVertical: Spacing.three, marginBottom: Spacing.four, borderWidth: 1, borderColor: 'rgba(31,191,156,0.15)' },
  confirmDetailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  confirmDetailLabel: { fontSize: 12, color: TEXT_SUB, fontWeight: '500' },
  confirmDetailValue: { fontSize: 14, color: PRIMARY, fontWeight: '700' },
  confirmDetailDivider: { height: 1, backgroundColor: 'rgba(31,191,156,0.2)', marginVertical: Spacing.two },
  confirmButtonRow: { flexDirection: 'row', gap: Spacing.two },
  confirmBtn: { flex: 1, paddingVertical: Spacing.three, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  confirmBtnCancel: { backgroundColor: 'rgba(31,191,156,0.1)', borderWidth: 1.5, borderColor: PRIMARY },
  confirmBtnCancelText: { color: PRIMARY, fontSize: 14, fontWeight: '700' },
  confirmBtnConfirm: { backgroundColor: PRIMARY_DARK },
  confirmBtnConfirmText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});

