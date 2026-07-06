import { GlassView } from 'expo-glass-effect';
import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView,
  Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { COMPANIES, verifyEmployee } from '@/services/api';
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

type Company = { id: string; name: string };

export default function CompanyScreen() {
  const router = useRouter();
  const { setEmployee } = useAuth();
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [employeeId, setEmployeeId]           = useState('');
  const [showPicker, setShowPicker]           = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState('');
  const [inputText, setInputText]             = useState('');
  const blurTimeoutRef                        = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleVerify = useCallback(async () => {
    setError('');
    if (!selectedCompany) { setError('Please select your company'); return; }
    if (!employeeId.trim()) { setError('Please enter your Employee ID'); return; }
    setLoading(true);
    try {
      const res = await verifyEmployee(selectedCompany.id, employeeId.trim());
      if (res.success && res.employee) {
        setEmployee({ companyId: selectedCompany.id, companyName: selectedCompany.name,
          employeeId: employeeId.trim(), employeeName: res.employee.name,
          employeeDesignation: res.employee.designation, loanEligibility: res.employee.loanEligibility });
        router.replace('/loan-application' as never);
      } else setError(res.message || 'Verification failed.');
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  }, [selectedCompany, employeeId]);

  const companies = COMPANIES as unknown as Company[];

  // Filter only while user is actively typing (no selection yet)
  const filteredCompanies = inputText.trim() && !selectedCompany
      ? companies.filter(c => c.name.toLowerCase().includes(inputText.toLowerCase()))
      : companies;

  const handleInputChange = (text: string) => {
    setInputText(text);
    setSelectedCompany(null);   // typing clears current selection
    setShowPicker(true);
    setError('');
  };

  const handleSelectCompany = (company: Company) => {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    setSelectedCompany(company);
    setInputText(company.name);
    setShowPicker(false);
    setError('');
  };

  // Delay close so FlatList item onPress fires before the picker hides
  const handleInputBlur = () => {
    blurTimeoutRef.current = setTimeout(() => setShowPicker(false), 250);
  };

  return (
      <View style={s.root}>
        <View style={s.bgGrad} />
        <View style={s.blob1} />
        <View style={s.blob2} />

        <SafeAreaView style={s.safe} edges={['bottom']}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex}>
            <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

              {/* Progress bar */}
              <View style={s.progressTrack}>
                <View style={s.progressFill} />
              </View>
              <Text style={s.stepLabel}>Step 2 of 3  •  Employment Verification</Text>

              {/* Section title */}
              <View style={s.titleSection}>
                <Text style={s.title}>Verify Employment</Text>
                <Text style={s.subtitle}>
                  Select your employer and enter your Employee ID to check loan eligibility.
                </Text>
              </View>

              {/* Glass form card */}
              <GlassView glassEffectStyle="regular" colorScheme="light"
                         style={[s.card, { backgroundColor: GLASS_BG, borderColor: GLASS_BD }]}>

                {/* ── Company combobox ── */}
                <View style={s.field}>
                  <Text style={s.label}>Company <Text style={{ color: '#FF6B6B' }}>*</Text></Text>

                  <View style={s.comboWrapper}>
                    {/* Input row */}
                    <View style={[
                      s.comboInputRow,
                      { borderColor: error && !selectedCompany ? '#FF6B6B' : showPicker ? PRIMARY : INPUT_BD },
                      showPicker && s.comboInputRowOpen,
                    ]}>
                      <TextInput
                          style={s.comboTextInput}
                          placeholder="Search or select company…"
                          placeholderTextColor="rgba(0,0,0,0.35)"
                          value={inputText}
                          onChangeText={handleInputChange}
                          onFocus={() => setShowPicker(true)}
                          onBlur={handleInputBlur}
                          selectionColor={PRIMARY}
                          autoCorrect={false}
                          autoCapitalize="none"
                      />
                      <Text style={[s.comboChevron, { color: showPicker ? PRIMARY : TEXT_SUB }]}>
                        {showPicker ? '▲' : '▼'}
                      </Text>
                    </View>

                    {/* Inline dropdown */}
                    {showPicker && (
                        <View style={s.dropdown}>
                          <FlatList
                              data={filteredCompanies}
                              keyExtractor={i => i.id}
                              keyboardShouldPersistTaps="handled"
                              nestedScrollEnabled
                              style={s.dropdownList}
                              showsVerticalScrollIndicator={false}
                              ListEmptyComponent={
                                <View style={s.emptyState}>
                                  <Text style={s.emptyTxt}>No companies match "{inputText}"</Text>
                                </View>
                              }
                              renderItem={({ item }) => (
                                  <Pressable
                                      style={[s.companyItem, selectedCompany?.id === item.id && s.companyItemActive]}
                                      onPress={() => handleSelectCompany(item)}>
                                    <Text style={[s.companyName, selectedCompany?.id === item.id && { color: PRIMARY }]}>
                                      {item.name}
                                    </Text>
                                    {selectedCompany?.id === item.id && (
                                        <Text style={{ color: PRIMARY, fontWeight: '800' }}>✓</Text>
                                    )}
                                  </Pressable>
                              )}
                              ItemSeparatorComponent={() => <View style={s.sep} />}
                          />
                        </View>
                    )}
                  </View>
                </View>

                {/* Employee ID */}
                <View style={s.field}>
                  <Text style={s.label}>Employee ID <Text style={{ color: '#FF6B6B' }}>*</Text></Text>
                  <TextInput
                      style={[s.input, { borderColor: error && !employeeId.trim() ? '#FF6B6B' : INPUT_BD }]}
                      placeholder="e.g. EMP1234 or TCS00123"
                      placeholderTextColor="rgba(0,0,0,0.35)"
                      value={employeeId} selectionColor={PRIMARY}
                      onChangeText={v => { setEmployeeId(v); setError(''); }}
                      autoCapitalize="characters" returnKeyType="done" onSubmitEditing={handleVerify}
                  />
                </View>

                {error ? (
                    <View style={s.errorBox}>
                      <Text style={s.errorTxt}>⚠  {error}</Text>
                    </View>
                ) : null}

                <Pressable style={[s.btn, { opacity: loading ? 0.75 : 1 }]} onPress={handleVerify} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnTxt}>Verify & Continue →</Text>}
                </Pressable>

                <View style={s.demoBadge}>
                  <Text style={{ color: TEXT_SUB, fontSize: 12, textAlign: 'center' }}>
                    🔑 Demo: any Employee ID with 4+ characters
                  </Text>
                </View>
              </GlassView>

              {/* Security note */}
              <GlassView glassEffectStyle="clear" colorScheme="light"
                         style={[s.infoCard, { backgroundColor: 'rgba(32,138,239,0.06)', borderColor: 'rgba(32,138,239,0.18)' }]}>
                <Text style={{ color: PRIMARY, fontWeight: '700', fontSize: 13, marginBottom: 4 }}>🔒 Your data is secure</Text>
                <Text style={{ color: TEXT_SUB, fontSize: 12, lineHeight: 18 }}>
                  Employment details are verified directly with your employer. All data is encrypted end-to-end.
                </Text>
              </GlassView>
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
  blob1: { position: 'absolute', width: 320, height: 320, borderRadius: 160, backgroundColor: PRIMARY, opacity: 0.05, top: -80, right: -80 },
  blob2: { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: '#6B28FF', opacity: 0.04, bottom: 100, left: -80 },
  safe: { flex: 1 }, flex: { flex: 1 },
  scroll: { paddingBottom: Spacing.five },
  progressTrack: { height: 3, backgroundColor: 'rgba(0,0,0,0.06)' },
  progressFill: { height: 3, width: '66%', borderRadius: 2, backgroundColor: PRIMARY, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 6 },
  stepLabel: { fontSize: 12, color: TEXT_SUB, textAlign: 'right', paddingHorizontal: Spacing.three, marginTop: Spacing.one, marginBottom: Spacing.three },
  titleSection: { paddingHorizontal: Spacing.three, marginBottom: Spacing.three, gap: 6 },
  title: { fontSize: 24, fontWeight: '700', color: TEXT },
  subtitle: { fontSize: 14, color: TEXT_SUB, lineHeight: 20 },
  card: {
    marginHorizontal: Spacing.three, borderRadius: 24, padding: Spacing.four, borderWidth: 1,
    gap: Spacing.three, overflow: 'visible',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4,
  },
  field: { gap: Spacing.one },
  label: { fontSize: 14, fontWeight: '600', color: TEXT },

  // ── Combobox ──
  comboWrapper: {},
  comboInputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: INPUT_BG, borderWidth: 1.5, borderRadius: 14,
    paddingHorizontal: Spacing.three,
  },
  comboInputRowOpen: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  comboTextInput: {
    flex: 1, fontSize: 15, color: TEXT,
    paddingVertical: Platform.select({ ios: 14, android: 12 }) ?? 14,
  },
  comboChevron: { fontSize: 10, fontWeight: '700', paddingLeft: 8 },
  dropdown: {
    borderWidth: 1.5, borderTopWidth: 1,
    borderColor: PRIMARY, borderTopColor: 'rgba(0,0,0,0.1)',
    borderBottomLeftRadius: 14, borderBottomRightRadius: 14,
    backgroundColor: '#FFFFFF', overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.10, shadowRadius: 10, elevation: 6,
  },
  dropdownList: { maxHeight: 220 },
  // ── Regular input ──
  input: {
    backgroundColor: INPUT_BG, borderWidth: 1.5, borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Platform.select({ ios: 14, android: 12 }) ?? 14,
    fontSize: 15, color: TEXT,
  },
  errorBox: { backgroundColor: 'rgba(255,107,107,0.1)', padding: Spacing.two, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,107,107,0.25)' },
  errorTxt: { color: '#FF6B6B', fontSize: 13 },
  btn: {
    paddingVertical: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.55, shadowRadius: 18, elevation: 12,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(135deg, #3AADFF 0%, #1060CC 100%)',
  },
  btnTxt: { color: '#000', fontSize: 16, fontWeight: '700' },
  demoBadge: { backgroundColor: 'rgba(32,138,239,0.1)', padding: Spacing.two, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(32,138,239,0.2)' },
  infoCard: { marginHorizontal: Spacing.three, marginTop: Spacing.three, borderRadius: 16, padding: Spacing.three, borderWidth: 1 },

  // ── Dropdown items ──
  companyItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.four, paddingVertical: 15 },
  companyItemActive: { backgroundColor: 'rgba(32,138,239,0.08)' },
  companyName: { fontSize: 15, color: TEXT, flex: 1 },
  sep: { height: 1, backgroundColor: 'rgba(0,0,0,0.06)', marginHorizontal: Spacing.three },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.four },
  emptyTxt: { color: TEXT_SUB, fontSize: 14 },
});
