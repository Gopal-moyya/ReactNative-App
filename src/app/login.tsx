import { GlassView } from 'expo-glass-effect';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { Spacing } from '@/constants/theme';
import { sendOtp, verifyOtp } from '@/services/api';

// ── 3-D Design tokens ──────────────────────────────────────────────────────
const PRIMARY   = '#208AEF';
const BG        = 'rgba(125,125,155,0.2)';
const TEXT      = '#0A0E1A';
const TEXT_SUB  = 'rgba(10,14,26,0.5)';
const GLASS_BG  = Platform.OS === 'ios' ? 'transparent' : '#FFFFFF';
const GLASS_BD  = 'rgba(0,0,0,0.08)';
const INPUT_BG  = 'rgba(0,0,255,0.04)';
const INPUT_BD  = 'rgba(0,0,0,0.12)';
const OTP_TIMEOUT = 30;
type Step = 'mobile' | 'otp';

// ── Glowing step dot ───────────────────────────────────────────────────────
function StepDot({ num, active, done }: { num: number; active: boolean; done: boolean }) {
  const bg   = done ? '#00A651' : active ? PRIMARY : 'rgba(0,0,0,0.08)';
  const glow = done ? '#00A651' : active ? PRIMARY : 'transparent';
  return (
      <View style={[dot.circle, { backgroundColor: bg, shadowColor: glow,
        shadowOffset: { width: 0, height: 4 }, shadowOpacity: (active || done) ? 0.9 : 0, shadowRadius: 12, elevation: (active || done) ? 8 : 0 }]}>
        <Text style={[dot.label, { color: (active || done) ? '#fff' : 'rgba(0,0,0,0.3)' }]}>
          {done ? '✓' : String(num)}
        </Text>
      </View>
  );
}
const dot = StyleSheet.create({
  circle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  label:  { fontSize: 13, fontWeight: '700' },
});

// ══════════════════════════════════════════════════════════════════════════
export default function LoginScreen() {
  const router = useRouter();
  const { setPhone, setOtpVerified } = useAuth();

  const [step, setStep]             = useState<Step>('mobile');
  const [mobileInput, setMobileInput] = useState('');
  const [otp, setOtp]               = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [timer, setTimer]           = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = () => { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; } };
  const startTimer = () => {
    stopTimer(); setTimer(OTP_TIMEOUT);
    timerRef.current = setInterval(() => setTimer(t => { if (t <= 1) { stopTimer(); return 0; } return t - 1; }), 1000);
  };
  useEffect(() => () => stopTimer(), []);

  const isValidMobile = (v: string) => /^[6-9]\d{9}$/.test(v);

  const handleSendOtp = useCallback(async () => {
    setError('');
    if (!isValidMobile(mobileInput)) { setError('Enter a valid 10-digit Indian mobile number'); return; }
    setLoading(true);
    try {
      const res = await sendOtp(mobileInput);
      if (res.success) { setPhone(mobileInput); setStep('otp'); startTimer(); }
      else setError(res.message);
    } catch { setError('Could not send OTP. Check your connection.'); }
    finally { setLoading(false); }
  }, [mobileInput]);

  const handleVerifyOtp = useCallback(async () => {
    setError('');
    if (otp.length !== 6) { setError('Enter the 6-digit OTP'); return; }
    setLoading(true);
    try {
      const res = await verifyOtp(mobileInput, otp);
      if (res.success) { setOtpVerified(); router.replace('/company' as never); }
      else setError(res.message);
    } catch { setError('Verification failed. Please try again.'); }
    finally { setLoading(false); }
  }, [mobileInput, otp]);

  const handleResend = () => { setOtp(''); setError(''); handleSendOtp(); };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
      <View style={s.root}>
        {/* Deep-space gradient */}
        <View style={s.bgGrad} />
        {/* Decorative glow blobs */}
        <View style={s.blob1} />
        <View style={s.blob2} />

        <SafeAreaView style={s.safe}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex}>
            <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

              {/* ── 3-D Hero ── */}
              <View style={s.hero}>
                <View style={s.logoOuterRing} />
                <View style={s.logoInner}>
                  <Text style={s.logoRupee}>₹</Text>
                </View>
                <Text style={s.appName}>FioLoan</Text>
                <Text style={s.tagline}>Quick loans for salaried professionals</Text>
              </View>

              {/* ── Step indicator ── */}
              <View style={s.stepRow}>
                <StepDot num={1} active={step === 'mobile'} done={step === 'otp'} />
                <View style={[s.stepLine, { backgroundColor: step === 'otp' ? PRIMARY : GLASS_BD }]} />
                <StepDot num={2} active={step === 'otp'}    done={false} />
                <View style={[s.stepLine, { backgroundColor: GLASS_BD }]} />
                <StepDot num={3} active={false}             done={false} />
              </View>

              <View style={s.glassViewOuter}>
                {/* ── Glass form card ── */}
                <GlassView glassEffectStyle="regular" colorScheme="light"
                           style={[s.card, {flexWrap:'wrap',backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}>

                  {step === 'mobile' ? (
                      <>
                        <Text style={s.cardTitle}>Verify your mobile number</Text>
                        <Text style={s.cardSub}>We'll send a one-time password to verify your identity</Text>

                        <View style={[s.phoneRow, { borderColor: error ? '#FF6B6B' : INPUT_BD }]}>
                          <View style={s.countryCode}>
                            <Text style={s.ccText}>🇮🇳  +91</Text>
                          </View>
                          <TextInput
                              style={s.phoneInput}
                              placeholder="10-digit mobile number"
                              placeholderTextColor="rgba(0,0,0,0.35)"
                              keyboardType="phone-pad" maxLength={10}
                              value={mobileInput} selectionColor={PRIMARY}
                              onChangeText={v => { setMobileInput(v.replace(/[^0-9]/g, '')); setError(''); }}
                              returnKeyType="done" onSubmitEditing={handleSendOtp}
                          />
                        </View>
                        {error ? <Text style={s.errorText}>{error}</Text> : null}
                        <Pressable style={[s.btn, { opacity: loading ? 0.50 : 1 }]} onPress={handleSendOtp} disabled={loading}>
                          {loading ? <ActivityIndicator color="#f00" /> : <Text style={s.btnText}>Send OTP</Text>}
                        </Pressable>
                      </>
                  ) : (
                      <>
                        <Text style={s.cardTitle}>Enter OTP</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap'}}>
                          <Text style={s.cardSub}>Sent to +91 {mobileInput}</Text>
                          <Pressable onPress={() => { setStep('mobile'); setError(''); setOtp(''); }}>
                            <Text style={[s.cardSub, { color: PRIMARY, fontWeight: '600' }]}>  Change</Text>
                          </Pressable>
                        </View>

                        <TextInput
                            style={[s.otpInput, { borderColor: error ? '#FF6B6B' : INPUT_BD }]}
                            placeholder="• • • • • •"
                            placeholderTextColor="rgba(0,0,0,0.35)"
                            keyboardType="number-pad" maxLength={6}
                            value={otp} selectionColor={PRIMARY}
                            onChangeText={v => { setOtp(v.replace(/[^0-9]/g, '')); setError(''); }}
                            textAlign="center" returnKeyType="done" onSubmitEditing={handleVerifyOtp} autoFocus
                        />
                        {error ? <Text style={s.errorText}>{error}</Text> : null}

                        <View style={{ alignItems: 'center' }}>
                          {timer > 0
                              ? <Text style={[s.cardSub, { fontSize: 13 }]}>Resend OTP in {timer}s</Text>
                              : <Pressable onPress={handleResend} disabled={loading}>
                                <Text style={{ color: PRIMARY, fontWeight: '600', fontSize: 14 }}>Resend OTP</Text>
                              </Pressable>
                          }
                        </View>

                        <View style={s.demoBadge}>
                          <Text style={{ color: TEXT_SUB, fontSize: 12 }}>
                            🔑 Demo OTP: <Text style={{ color: PRIMARY, fontWeight: '700' }}>123456</Text>
                          </Text>
                        </View>

                        <Pressable style={[s.btn, { opacity: loading ? 0.75 : 1 }]} onPress={handleVerifyOtp} disabled={loading}>
                          {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Verify OTP</Text>}
                        </Pressable>
                      </>
                  )}
                </GlassView>
              </View>

              <Text style={s.footer}>By continuing you agree to our Terms of Service and Privacy Policy</Text>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: BG },
  bgGrad: {
    ...StyleSheet.absoluteFill,
    // @ts-ignore – RN 0.74+ experimental gradient
    experimental_backgroundImage: 'linear-gradient(160deg, #FFFFFF 0%, #F0F5FF 60%, #EAF2FF 100%)',
  },
  blob1: { position: 'absolute', width: 360, height: 360, borderRadius: 180, backgroundColor: PRIMARY, opacity: 0.05, top: -100, right: -100 },
  blob2: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: '#6B28FF', opacity: 0.04, bottom: 140, left: -90 },
  safe:  { flex: 1 },
  flex:  { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: Spacing.five },
  // Hero
  hero: { alignItems: 'center', paddingTop: 56, paddingBottom: 32, gap: Spacing.two },
  logoOuterRing: { position: 'absolute', top: 44, width: 130, height: 130, borderRadius: 65, borderWidth: 1.5, borderColor: 'rgba(32,138,239,0.3)', shadowColor: PRIMARY, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 0 },
  logoInner: {
    width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.8, shadowRadius: 24, elevation: 18,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(145deg, #3AADFF 0%, #1060CC 100%)',
  },
  logoRupee: { fontSize: 42, color: '#fff', fontWeight: '800' },
  appName: { fontSize: 32, fontWeight: '800', color: TEXT, letterSpacing: -0.5 },
  tagline: { fontSize: 13, color: TEXT_SUB, textAlign: 'center', paddingHorizontal: Spacing.five },
  // Step row
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 56, paddingVertical: 20 },
  glassViewOuter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center'},
  stepLine: { flex: 1, height: 1.5, borderRadius: 1, marginHorizontal: 8 },
  // Glass card
  card: {marginHorizontal: Spacing.three, marginTop: Spacing.two, borderRadius: 24, padding: Spacing.six, borderWidth: 1, gap: Spacing.three, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4},
  cardTitle: { fontSize: 20, fontWeight: '700', color: TEXT },
  cardSub: { fontSize: 14, color: TEXT_SUB, lineHeight: 20 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: INPUT_BG, borderWidth: 1.5, borderRadius: 10, overflow: 'visible'},
  countryCode: { paddingHorizontal: Spacing.three, paddingVertical: 14, borderRightWidth: 1, borderRightColor: GLASS_BD },
  ccText: { fontSize: 15, fontWeight: '600', color: TEXT },
  phoneInput: { flex: 1, fontSize: 16, color: TEXT, paddingHorizontal: Spacing.three, paddingVertical: Platform.select({ ios: 14, android: 12 }) ?? 14 },
  otpInput: { fontSize: 34, letterSpacing: 18, borderWidth: 1.5, borderRadius: 14, paddingVertical: Spacing.three, paddingHorizontal: Spacing.four, fontWeight: '700', color: TEXT, backgroundColor: INPUT_BG },
  demoBadge: { backgroundColor: 'rgba(32,138,239,0.06)', padding: Spacing.two, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(32,138,239,0.15)' },
  errorText: { color: '#FF6B6B', fontSize: 13 },
  btn: {
    paddingVertical: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.55, shadowRadius: 18, elevation: 12,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #3AADFF 0%, #1060CC 100%)',
  },
  btnText: { color: '#000', fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', fontSize: 11, color: 'rgba(0,0,0,0.3)', marginTop: Spacing.four, paddingHorizontal: Spacing.four, lineHeight: 16, width: '100%', maxWidth: 480 },
});

