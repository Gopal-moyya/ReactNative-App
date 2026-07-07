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

// ── OTP Block Input Component ──────────────────────────────────────────────
function OtpBlockInput({ value, onChangeText, error }: { value: string; onChangeText: (text: string) => void; error: boolean }) {
  const inputRef = useRef<TextInput>(null);
  const otpArray = value.padEnd(6, '').split('');

  const handleChange = (text: string) => {
    const sanitized = text.replace(/[^0-9]/g, '').slice(0, 6);
    onChangeText(sanitized);
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return (
    <Pressable onPress={focusInput} style={s.otpContainer}>
      {Array.from({ length: 6 }).map((_, index) => (
        <View
          key={index}
          style={[
            s.otpBlock,
            { borderColor: error ? '#E74C3C' : PRIMARY },
          ]}
        >
          <Text style={s.otpBlockText}>{otpArray[index] || ''}</Text>
        </View>
      ))}
      <TextInput
        ref={inputRef}
        style={s.otpHiddenInput}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        selectionColor={PRIMARY}
        returnKeyType="done"
      />
    </Pressable>
  );
}

// ── 3-D Design tokens ──────────────────────────────────────────────────────
const PRIMARY   = '#1FBF9C';
const PRIMARY_DARK = '#001D47';
const BG        = '#FFFFFF';
const TEXT      = '#001D47';
const TEXT_SUB  = '#666666';
const GLASS_BG  = '#FFFFFF';
const GLASS_BD  = 'rgba(31,191,156,0.15)';
const INPUT_BG  = '#E8F9F6';
const INPUT_BD  = 'rgba(31,191,156,0.30)';
const OTP_TIMEOUT = 30;
type Step = 'mobile' | 'otp';

// ── Glowing step dot ───────────────────────────────────────────────────────
function StepDot({ num, active, done }: { num: number; active: boolean; done: boolean }) {
  const bg   = done ? '#1FBF9C' : active ? '#1FBF9C' : 'rgba(31,191,156,0.1)';
  const glow = done ? '#1FBF9C' : active ? '#1FBF9C' : 'transparent';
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
  circle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  label:  { fontSize: 12, fontWeight: '700' },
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
      if (res.success) { setOtpVerified(); router.replace('/verify-employment' as never); }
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
                <Text style={s.appName}>IQPRO</Text>
                <Text style={s.tagline}>Instant loans, instant approval</Text>
              </View>


              <View style={s.glassViewOuter}>
                {/* ── Glass form card ── */}
                <GlassView glassEffectStyle="regular" colorScheme="light"
                           style={[s.card, {flexWrap:'wrap',backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}>

                  {step === 'mobile' ? (
                      <>
                        <Text style={s.cardTitle}>Verify your mobile number</Text>
                        <Text style={s.cardSub}>We'll send a one-time password to verify your identity</Text>

                        <View style={[s.phoneRow, { borderColor: error ? '#E74C3C' : INPUT_BD }]}>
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
                            <Text style={[s.cardSub, { color: PRIMARY, fontWeight: '600' }]}> Change</Text>
                          </Pressable>
                        </View>

                        <OtpBlockInput
                            value={otp}
                            onChangeText={v => { setOtp(v); setError(''); }}
                            error={!!error}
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
    backgroundColor: '#FFFFFF',
  },
  blob1: { position: 'absolute', width: 360, height: 360, borderRadius: 180, backgroundColor: PRIMARY, opacity: 0.04, top: -100, right: -100 },
  blob2: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: PRIMARY_DARK, opacity: 0.03, bottom: 140, left: -90 },
  safe:  { flex: 1 },
  flex:  { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: Spacing.five },
  // Hero
  hero: { alignItems: 'center', paddingTop: 32, paddingBottom: 20, gap: Spacing.one },
  logoOuterRing: { position: 'absolute', top: 20, width: 100, height: 100, borderRadius: 50, borderWidth: 1.5, borderColor: 'rgba(31,191,156,0.3)', shadowColor: PRIMARY, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 0 },
  logoInner: {
    width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(31,191,156,0.25)',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.6, shadowRadius: 16, elevation: 12,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(145deg, #1FBF9C 0%, #158A73 100%)',
  },
  logoRupee: { fontSize: 32, color: '#fff', fontWeight: '800' },
  appName: { fontSize: 26, fontWeight: '800', color: PRIMARY_DARK, letterSpacing: -0.3 },
  tagline: { fontSize: 12, color: TEXT_SUB, textAlign: 'center', paddingHorizontal: Spacing.four },
  // Step row
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingVertical: 16 },
  glassViewOuter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center'},
  stepLine: { flex: 1, height: 1.5, borderRadius: 1, marginHorizontal: 6, backgroundColor: 'rgba(31,191,156,0.2)' },
  // Glass card
  card: {marginHorizontal: Spacing.two, marginTop: Spacing.one, borderRadius: 20, padding: Spacing.four, borderWidth: 1.5, gap: Spacing.three, overflow: 'hidden',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 8},
  cardTitle: { fontSize: 18, fontWeight: '700', color: PRIMARY_DARK },
  cardSub: { fontSize: 13, color: TEXT_SUB, lineHeight: 19 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: INPUT_BG, borderWidth: 1.5, borderRadius: 12, borderColor: INPUT_BD, overflow: 'visible'},
  countryCode: { paddingHorizontal: Spacing.three, paddingVertical: 12, borderRightWidth: 1.5, borderRightColor: INPUT_BD },
  ccText: { fontSize: 14, fontWeight: '600', color: TEXT },
  phoneInput: { flex: 1, fontSize: 16, color: TEXT, paddingHorizontal: Spacing.three, paddingVertical: Platform.select({ ios: 12, android: 10 }) ?? 12 },
  // OTP Block Input
  otpContainer: { flexDirection: 'row', justifyContent: 'center', gap: 10, alignItems: 'center', position: 'relative' },
  otpBlock: { width: 50, height: 60, borderWidth: 2, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: INPUT_BG },
  otpBlockText: { fontSize: 24, fontWeight: '700', color: TEXT },
  otpHiddenInput: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  demoBadge: { backgroundColor: 'rgba(31,191,156,0.1)', padding: Spacing.two, borderRadius: 10, alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(31,191,156,0.25)' },
  errorText: { color: '#E74C3C', fontSize: 12 },
  btn: {
    paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: PRIMARY_DARK,
    backgroundColor: PRIMARY_DARK,
    shadowColor: PRIMARY_DARK, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 6,
    marginTop: Spacing.one,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  footer: { textAlign: 'center', fontSize: 11, color: TEXT_SUB, marginTop: Spacing.three, paddingHorizontal: Spacing.three, lineHeight: 15, width: '100%', maxWidth: 480 },
});

