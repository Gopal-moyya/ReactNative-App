import { GlassView } from 'expo-glass-effect';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { Spacing } from '@/constants/theme';

const PRIMARY  = '#208AEF';
const SUCCESS  = '#00A651';
const BG       = '#FFFFFF';
const TEXT     = '#0A0E1A';
const TEXT_SUB = 'rgba(10,14,26,0.5)';
const GLASS_BG = 'rgba(0,0,0,0.02)';
const GLASS_BD = 'rgba(0,0,0,0.08)';

function fmt(n: number) { return '₹' + Math.round(n).toLocaleString('en-IN'); }

export default function SuccessScreen() {
  const router = useRouter();
  const auth   = useAuth();

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  const rows = [
    { label: 'Application ID',  value: auth.applicationId,            accent: true  },
    { label: 'Applicant',       value: auth.employeeName                             },
    { label: 'Mobile',          value: `+91 ${auth.phone}`                           },
    { label: 'Company',         value: auth.companyName                              },
    { label: 'Employee ID',     value: auth.employeeId                               },
    { label: 'Loan Amount',     value: fmt(auth.submittedLoanAmount)                 },
    { label: 'Tenure',          value: `${auth.submittedTenure} Months`              },
    { label: 'Monthly EMI',     value: fmt(auth.submittedEmi),         bold: true    },
    { label: 'Interest Rate',   value: '18% p.a.'                                   },
  ];

  return (
    <View style={s.root}>
      <View style={s.bgGrad} />
      {/* Green glow blob behind hero */}
      <View style={s.blobSuccess} />
      <View style={s.blobPurple} />

      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Success Hero ── */}
          <View style={s.hero}>
            {/* Outer pulse ring */}
            <View style={s.successRing} />
            {/* Main circle */}
            <View style={s.successCircle}>
              <Text style={s.successCheck}>✓</Text>
            </View>
            <Text style={s.heroTitle}>Application Submitted!</Text>
            <Text style={s.heroSub}>
              Your loan application has been received. We'll review your details and respond within 24–48 hours.
            </Text>
          </View>

          {/* ── Application ID badge ── */}
          <GlassView glassEffectStyle="regular" colorScheme="light"
            style={[s.appIdBadge, { backgroundColor: 'rgba(0,166,81,0.08)', borderColor: 'rgba(0,166,81,0.25)' }]}>
            <Text style={{ color: SUCCESS, fontSize: 12, fontWeight: '500' }}>Reference ID</Text>
            <Text style={s.appId}>
              {auth.applicationId}
            </Text>
            <Text style={{ color: TEXT_SUB, fontSize: 11 }}>Save this ID for future reference</Text>
          </GlassView>

          {/* ── Summary card ── */}
          <GlassView glassEffectStyle="regular" colorScheme="light"
            style={[s.card, { backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}>
            <Text style={s.cardTitle}>📋 Application Summary</Text>
            {rows.map((r, i) => (
              <View key={i}
                style={[s.summaryRow, i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.07)' }]}>
                <Text style={s.rowLabel}>{r.label}</Text>
                <Text style={[s.rowValue, r.accent && { color: SUCCESS, fontWeight: '800' }, r.bold && { color: PRIMARY }]}>
                  {r.value}
                </Text>
              </View>
            ))}
          </GlassView>

          {/* ── Next steps ── */}
          <GlassView glassEffectStyle="regular" colorScheme="light"
            style={[s.card, { backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}>
            <Text style={s.cardTitle}>⏭ What Happens Next?</Text>
            {[
              { n: '1', icon: '🔍', txt: 'Application review by our credit team (1–2 business days)' },
              { n: '2', icon: '📄', txt: 'Document verification and KYC completion' },
              { n: '3', icon: '✅', txt: 'Loan approval notification via SMS & email' },
              { n: '4', icon: '💸', txt: 'Disbursal to your registered bank account' },
            ].map(item => (
              <View key={item.n} style={s.step}>
                <View style={s.stepBubble}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{item.n}</Text>
                </View>
                <Text style={{ fontSize: 16 }}>{item.icon}</Text>
                <Text style={[s.stepTxt]}>{item.txt}</Text>
              </View>
            ))}
          </GlassView>

          {/* ── Support ── */}
          <GlassView glassEffectStyle="regular" colorScheme="light"
            style={[s.supportCard, { backgroundColor: 'rgba(32,138,239,0.08)', borderColor: 'rgba(32,138,239,0.22)' }]}>
            <Text style={{ color: PRIMARY, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>📞 Need Help?</Text>
            <Text style={{ color: TEXT_SUB, fontSize: 13, lineHeight: 18 }}>
              Contact us at{' '}
              <Text style={{ color: PRIMARY, fontWeight: '600' }}>support@fioloan.com</Text>{' '}
              or call{' '}
              <Text style={{ color: PRIMARY, fontWeight: '600' }}>1800-XXX-XXXX</Text>{' '}(toll-free)
            </Text>
          </GlassView>

          {/* ── Done button ── */}
          <View style={s.doneWrap}>
            <Pressable style={s.doneBtn}
              onPress={() => { auth.clearAuth(); router.replace('/login' as never); }}>
              <Text style={s.doneTxt}>Done</Text>
            </Pressable>
            <Text style={s.doneNote}>You'll receive SMS & email updates on your application status</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  bgGrad: {
    ...StyleSheet.absoluteFill,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(160deg, #FFFFFF 0%, #F0FFF6 50%, #F0F5FF 100%)',
  },
  blobSuccess: { position: 'absolute', width: 360, height: 360, borderRadius: 180, backgroundColor: SUCCESS, opacity: 0.04, top: -80, left: '50%', marginLeft: -180 },
  blobPurple:  { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: '#6B28FF', opacity: 0.03, bottom: 120, right: -60 },
  safe: { flex: 1 },
  scroll: { paddingBottom: 52 },
  // Hero
  hero: { alignItems: 'center', paddingTop: 56, paddingBottom: 40, paddingHorizontal: Spacing.four, gap: Spacing.two },
  successRing: { position: 'absolute', top: 38, width: 140, height: 140, borderRadius: 70, borderWidth: 1.5, borderColor: 'rgba(0,166,81,0.3)', shadowColor: SUCCESS, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 16 },
  successCircle: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(0,166,81,0.35)',
    backgroundColor: 'rgba(0,166,81,0.1)',
    shadowColor: SUCCESS, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 10 },
  successCheck: { fontSize: 48, color: SUCCESS, fontWeight: '800' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: SUCCESS, textAlign: 'center' },
  heroSub: { fontSize: 14, color: TEXT_SUB, textAlign: 'center', lineHeight: 22, paddingHorizontal: Spacing.two },
  // App ID
  appIdBadge: { marginHorizontal: Spacing.three, marginBottom: Spacing.three, borderRadius: 20, padding: Spacing.three, borderWidth: 1, alignItems: 'center', gap: Spacing.one, overflow: 'hidden',
    shadowColor: SUCCESS, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8 },
  appId: { fontSize: 24, fontWeight: '800', color: SUCCESS, letterSpacing: 1.5 },
  // Card
  card: { marginHorizontal: Spacing.three, marginBottom: Spacing.three, borderRadius: 24, padding: Spacing.three, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: TEXT, marginBottom: Spacing.two },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  rowLabel: { fontSize: 13, color: TEXT_SUB },
  rowValue: { fontSize: 13, color: TEXT, fontWeight: '600', textAlign: 'right', maxWidth: '55%' },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two, marginBottom: Spacing.two },
  stepBubble: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 2,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #3AADFF 0%, #1060CC 100%)' },
  stepTxt: { flex: 1, fontSize: 13, color: TEXT_SUB, lineHeight: 20 },
  supportCard: { marginHorizontal: Spacing.three, marginBottom: Spacing.three, borderRadius: 16, padding: Spacing.three, borderWidth: 1 },
  // Done
  doneWrap: { paddingHorizontal: Spacing.three, gap: Spacing.two },
  doneBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.55, shadowRadius: 20, elevation: 12,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #3AADFF 0%, #1060CC 100%)',
  },
  doneTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  doneNote: { textAlign: 'center', fontSize: 12, color: TEXT_SUB, lineHeight: 18 },
});

