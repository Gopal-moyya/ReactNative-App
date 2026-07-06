import { GlassView } from 'expo-glass-effect';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, BackHandler, KeyboardAvoidingView,
  Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { submitLoanApplication } from '@/services/api';
import { Spacing } from '@/constants/theme';

// ── 3-D tokens ──────────────────────────────────────────────────────────
const PRIMARY  = '#208AEF';
const BG       = '#FFFFFF';
const TEXT     = '#0A0E1A';
const TEXT_SUB = 'rgba(10,14,26,0.5)';
const GLASS_BG = Platform.OS === 'ios' ? 'transparent' : '#FFFFFF';
const GLASS_BD = 'rgba(0,0,0,0.08)';
const INPUT_BG = 'rgba(0,0,0,0.04)';
const INPUT_BD = 'rgba(0,0,0,0.12)';

const INTEREST_PA = 18;
const MONTHLY_R   = INTEREST_PA / 12 / 100;
const TENURES     = [6, 12, 18, 24, 36];
const MIN_LOAN    = 10000;

function fmt(n: number) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
function emi(p: number, n: number) {
  if (!p || !n) return 0;
  const r = MONTHLY_R, f = Math.pow(1 + r, n);
  return (p * r * f) / (f - 1);
}
function docFee(p: number) { return Math.min(999 + p * 0.005, 5999); }

function Row({ label, value, accent, bold, sub }: { label: string; value: string; accent?: boolean; bold?: boolean; sub?: string }) {
  return (
    <View style={row.wrap}>
      <View style={{ flex: 1 }}>
        <Text style={[row.label, { color: accent ? '#FFB347' : TEXT_SUB }]}>{label}</Text>
        {sub ? <Text style={{ fontSize: 10, color: TEXT_SUB, marginTop: 1 }}>{sub}</Text> : null}
      </View>
      <Text style={[row.value, { color: bold ? TEXT : TEXT_SUB, fontWeight: bold ? '700' : '600' }]}>{value}</Text>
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

  const amount    = parseInt(amountStr.replace(/[^0-9]/g, ''), 10) || 0;
  const monthlyEmi = useMemo(() => emi(amount, tenure), [amount, tenure]);
  const interest   = useMemo(() => Math.max(0, monthlyEmi * tenure - amount), [monthlyEmi, tenure, amount]);
  const fee        = useMemo(() => amount > 0 ? docFee(amount) : 0, [amount]);
  const total      = useMemo(() => amount + interest + fee, [amount, interest, fee]);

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

  const handleSubmit = useCallback(async () => {
    const e: { amount?: string; tc?: string } = {};
    if (!amount || amount < MIN_LOAN)          e.amount = `Minimum loan is ${fmt(MIN_LOAN)}`;
    else if (amount > auth.loanEligibility)    e.amount = `Max eligible: ${fmt(auth.loanEligibility)}`;
    if (!tcAccepted)                           e.tc = 'Accept the Terms & Conditions to proceed';
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      const res = await submitLoanApplication({ phone: auth.phone, companyId: auth.companyId,
        employeeId: auth.employeeId, loanAmount: amount, tenure, emi: Math.round(monthlyEmi), documentationFees: Math.round(fee) });
      if (res.success && res.applicationId) {
        auth.setApplicationId(res.applicationId, amount, tenure, Math.round(monthlyEmi));
        router.replace('/success' as never);
      } else Alert.alert('Error', res.message || 'Submission failed.');
    } catch { Alert.alert('Error', 'Network error. Please try again.'); }
    finally { setLoading(false); }
  }, [amount, tenure, tcAccepted, monthlyEmi, fee, auth]);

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
              <View style={s.progressTrack}><View style={s.progressFill} /></View>
              <Text style={s.headerStep}>Step 3 of 3  •  Loan Application</Text>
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
                <Text style={s.emiLabel}>Monthly EMI</Text>
                <Text style={s.emiValue}>{amount > 0 ? fmt(monthlyEmi) : '—'}</Text>
                {amount > 0 && <Text style={s.emiSub}>per month for {tenure} months</Text>}
              </View>

              <View style={s.breakdownList}>
                <Row label="Principal Amount"  value={amount > 0 ? fmt(amount)    : '—'} />
                <Row label={`Interest @ ${INTEREST_PA}% p.a.`} value={amount > 0 ? fmt(interest) : '—'} accent />
                <Row label="Documentation Fees" value={amount > 0 ? fmt(fee)      : '—'} />
                <View style={s.divider} />
                <Row label="Total Payable"      value={amount > 0 ? fmt(total)    : '—'} bold />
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
              <Text style={s.cardTitle}>📋 Terms & Conditions</Text>
              <View style={s.tcBox}>
                <Text style={s.tcText}>
                  {`By submitting, I confirm:\n\n• All information provided is accurate and true.\n• I authorize FioLoan to verify my employment with my employer and credit bureaus.\n• I agree to repay the loan EMI on or before the due date each month.\n• The interest rate of ${INTEREST_PA}% p.a. (reducing balance) is accepted.\n• Documentation/processing fees are non-refundable once submitted.\n• FioLoan may adjust the loan amount based on credit assessment.`}
                </Text>
              </View>
              <Pressable style={s.tcRow}
                onPress={() => { setTc(v => !v); setErrors(e => ({ ...e, tc: undefined })); }}
              >
                <View style={[s.checkbox, { backgroundColor: tcAccepted ? PRIMARY : 'transparent',
                  borderColor: errors.tc ? '#FF6B6B' : tcAccepted ? PRIMARY : GLASS_BD }]}>
                  {tcAccepted && <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>✓</Text>}
                </View>
                <Text style={s.tcLabel}>I have read and accept the Terms & Conditions</Text>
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
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  bgGrad: {
    ...StyleSheet.absoluteFill,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(160deg, #FFFFFF 0%, #F0F5FF 60%, #EAF2FF 100%)',
  },
  blob1: { position: 'absolute', width: 400, height: 400, borderRadius: 200, backgroundColor: PRIMARY, opacity: 0.05, top: -120, right: -120 },
  blob2: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: '#6B28FF', opacity: 0.04, bottom: 200, left: -100 },
  safe: { flex: 1 }, flex: { flex: 1 },
  scroll: { paddingBottom: 52 },
  // Header
  header: { backgroundColor: 'rgba(32,138,239,0.15)', borderBottomWidth: 1, borderBottomColor: 'rgba(32,138,239,0.2)', paddingHorizontal: Spacing.three, paddingTop: Spacing.two, paddingBottom: Spacing.four },
  progressTrack: { height: 3, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 2, marginBottom: Spacing.two, overflow: 'hidden' },
  progressFill: { height: 3, width: '100%', borderRadius: 2, backgroundColor: PRIMARY, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 6 },
  headerStep: { color: TEXT_SUB, fontSize: 12, marginBottom: 4 },
  headerGreeting: { color: TEXT, fontSize: 24, fontWeight: '700' },
  // Employee card
  empCard: { flexDirection: 'row', alignItems: 'center', margin: Spacing.three, borderRadius: 20, padding: Spacing.three, borderWidth: 1, gap: Spacing.two, overflow: 'hidden',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 4 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)',
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #3AADFF 0%, #1060CC 100%)' },
  avatarLetter: { color: '#fff', fontSize: 22, fontWeight: '700' },
  empName: { fontSize: 15, fontWeight: '700', color: TEXT },
  empSub: { fontSize: 12, color: TEXT_SUB, marginTop: 2 },
  eligBadge: { alignItems: 'center', padding: 10, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,230,118,0.3)', backgroundColor: 'rgba(0,230,118,0.08)' },
  eligLabel: { color: '#00E676', fontSize: 10, fontWeight: '700' },
  eligValue: { color: '#00E676', fontSize: 13, fontWeight: '800', marginTop: 1 },
  // Card
  card: { marginHorizontal: Spacing.three, marginBottom: Spacing.three, borderRadius: 24, padding: Spacing.three, borderWidth: 1, gap: Spacing.three, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: TEXT },
  field: { gap: Spacing.one },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: TEXT },
  amountRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: INPUT_BG, borderWidth: 1.5, borderRadius: 14, paddingLeft: Spacing.three },
  rupeeSign: { fontSize: 20, fontWeight: '700', color: PRIMARY, paddingRight: 4 },
  amountInput: { flex: 1, fontSize: 16, color: TEXT, paddingVertical: Platform.select({ ios: 14, android: 12 }) ?? 14 },
  amountFmt: { fontSize: 13, fontWeight: '600', color: PRIMARY, textAlign: 'right' },
  tenureRow: { flexDirection: 'row', gap: Spacing.two },
  tenureChip: { flex: 1, alignItems: 'center', paddingVertical: 13, borderRadius: 14, borderWidth: 1.5, minWidth: 50 },
  tenureChipActive: { borderColor: PRIMARY, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 6,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #3AADFF 0%, #1060CC 100%)' },
  tenureChipInactive: { borderColor: GLASS_BD, backgroundColor: INPUT_BG },
  tenureNum: { fontSize: 17, fontWeight: '800' },
  tenureMo: { fontSize: 10, marginTop: -2 },
  // EMI
  emiSpotlight: { alignItems: 'center', borderRadius: 16, padding: Spacing.three, borderWidth: 1, borderColor: 'rgba(32,138,239,0.3)', backgroundColor: 'rgba(32,138,239,0.08)' },
  emiLabel: { color: TEXT_SUB, fontSize: 12, marginBottom: 4 },
  emiValue: { color: PRIMARY, fontSize: 36, fontWeight: '800' },
  emiSub: { color: TEXT_SUB, fontSize: 12, marginTop: 4 },
  breakdownList: { gap: Spacing.two },
  divider: { height: 1, backgroundColor: GLASS_BD },
  rateNote: { backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 10, padding: Spacing.two, borderWidth: 1, borderColor: GLASS_BD },
  // T&C
  tcBox: { backgroundColor: INPUT_BG, borderRadius: 12, padding: Spacing.two, borderWidth: 1, borderColor: GLASS_BD, maxHeight: 180 },
  tcText: { fontSize: 13, color: TEXT_SUB, lineHeight: 20 },
  tcRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tcLabel: { flex: 1, fontSize: 13, color: TEXT, lineHeight: 20 },
  errTxt: { color: '#FF6B6B', fontSize: 12 },
  // Submit
  submitWrap: { paddingHorizontal: Spacing.three, gap: Spacing.two },
  submitBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.6, shadowRadius: 22, elevation: 14,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #3AADFF 0%, #1060CC 100%)',
  },
  submitTxt: { color: '#fff', fontSize: 17, fontWeight: '800' },
  submitNote: { textAlign: 'center', fontSize: 12, color: TEXT_SUB },
});

