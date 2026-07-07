import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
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

import { Spacing } from '@/constants/theme';

// ── Design tokens ──────────────────────────────────────────────────────────
const PRIMARY = '#1FBF9C';
const PRIMARY_DARK = '#001D47';
const BG = '#FFFFFF';
const TEXT = '#001D47';
const TEXT_SUB = '#666666';
const INPUT_BG = '#E8F9F6';
const INPUT_BD = 'rgba(31,191,156,0.30)';
const HEADER_BG = PRIMARY;

export default function VerifyEmploymentScreen() {
  const router = useRouter();
  const [company, setCompany] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const companies = [
    'Acme Corporation',
    'Tech Innovations Ltd',
    'Global Finance Inc',
    'Digital Solutions Co',
    'Enterprise Group',
  ];

  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  const [filteredCompanies, setFilteredCompanies] = useState(companies);

  const handleCompanySearch = (text: string) => {
    setCompany(text);
    if (text.trim()) {
      const filtered = companies.filter(c =>
        c.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredCompanies(filtered);
    } else {
      setFilteredCompanies(companies);
    }
  };

  const handleSelectCompany = (selectedCompany: string) => {
    setCompany(selectedCompany);
    setShowCompanyDropdown(false);
    setFilteredCompanies(companies);
  };

  const handleVerify = useCallback(async () => {
    setError('');
    if (!company.trim()) {
      setError('Please select a company');
      return;
    }
    if (!employeeId.trim()) {
      setError('Please enter your Employee ID');
      return;
    }
    if (employeeId.length < 4) {
      setError('Employee ID must be at least 4 characters');
      return;
    }

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      router.push('/loan-application' as never);
    }, 1500);
  }, [company, employeeId]);

  return (
    <View style={s.root}>
      <SafeAreaView style={s.safe} edges={['top']}>
        {/* Header */}
        <View style={s.header}>
          <Pressable onPress={() => router.back()} style={s.backBtn}>
            <Text style={s.backBtnText}>←</Text>
          </Pressable>
          <Text style={s.headerTitle}>Verify Employment</Text>
          <View style={{ width: 40 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={s.flex}
        >
          <ScrollView
            contentContainerStyle={s.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Title Section */}
            <View style={s.titleSection}>
              <Text style={s.mainTitle}>Verify Employment</Text>
              <Text style={s.description}>
                Select your employer and enter your Employee ID to check loan eligibility.
              </Text>
            </View>

            {/* Form Card */}
            <View style={s.formCard}>
              {/* Company Field */}
              <View style={s.fieldGroup}>
                <Text style={s.label}>
                  Company <Text style={s.required}>*</Text>
                </Text>
                <Pressable
                  onPress={() => setShowCompanyDropdown(!showCompanyDropdown)}
                  style={[s.input, { paddingHorizontal: 0 }]}
                >
                  <TextInput
                    style={s.companyInput}
                    placeholder="Search or select company..."
                    placeholderTextColor={TEXT_SUB}
                    value={company}
                    onChangeText={handleCompanySearch}
                    editable={true}
                  />
                  <Text style={s.dropdownIcon}>▼</Text>
                </Pressable>

                {/* Dropdown List */}
                {showCompanyDropdown && filteredCompanies.length > 0 && (
                  <View style={s.dropdown}>
                    {filteredCompanies.map((comp, index) => (
                      <Pressable
                        key={index}
                        onPress={() => handleSelectCompany(comp)}
                        style={s.dropdownItem}
                      >
                        <Text style={s.dropdownItemText}>{comp}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>

              {/* Employee ID Field */}
              <View style={s.fieldGroup}>
                <Text style={s.label}>
                  Employee ID <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  style={s.input}
                  placeholder="e.g. EMP1234 or TCS00123"
                  placeholderTextColor={TEXT_SUB}
                  value={employeeId}
                  onChangeText={v => {
                    setEmployeeId(v);
                    setError('');
                  }}
                  keyboardType="default"
                />
              </View>

              {error && <Text style={s.errorText}>{error}</Text>}

              {/* Verify Button */}
              <Pressable
                style={[s.verifyBtn, { opacity: loading ? 0.7 : 1 }]}
                onPress={handleVerify}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={s.verifyBtnText}>Verify & Continue →</Text>
                )}
              </Pressable>

              {/* Demo Info */}
              <View style={s.demoBadge}>
                <Text style={s.demoBadgeText}>
                  📋 Demo: any Employee ID with 4+ characters
                </Text>
              </View>
            </View>

            {/* Security Section */}
            <View style={s.securitySection}>
              <Text style={s.securityIcon}>🔒</Text>
              <View style={s.securityContent}>
                <Text style={s.securityTitle}>Your data is secure</Text>
                <Text style={s.securityDesc}>
                  Employment details are verified directly with your employer. All data is encrypted end-to-end.
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: Spacing.five,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: HEADER_BG,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  stepIndicator: {
    fontSize: 12,
    color: TEXT_SUB,
    marginHorizontal: Spacing.four,
    marginTop: Spacing.four,
    fontWeight: '500',
  },
  titleSection: {
    marginHorizontal: Spacing.four,
    marginTop: Spacing.three,
    marginBottom: Spacing.four,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: TEXT,
    marginBottom: Spacing.one,
  },
  description: {
    fontSize: 14,
    color: TEXT_SUB,
    lineHeight: 20,
  },
  formCard: {
    marginHorizontal: Spacing.three,
    backgroundColor: '#F8FAFB',
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: TEXT,
  },
  required: {
    color: '#E74C3C',
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: INPUT_BG,
    borderWidth: 1.5,
    borderColor: INPUT_BD,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  companyInput: {
    flex: 1,
    fontSize: 14,
    color: TEXT,
    paddingVertical: 0,
  },
  dropdownIcon: {
    fontSize: 12,
    color: TEXT_SUB,
    marginRight: Spacing.two,
  },
  dropdown: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: INPUT_BD,
    borderRadius: 8,
    marginTop: Spacing.one,
    overflow: 'hidden',
    borderTopWidth: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  dropdownItem: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(31,191,156,0.1)',
  },
  dropdownItemText: {
    fontSize: 14,
    color: TEXT,
  },
  errorText: {
    color: '#E74C3C',
    fontSize: 12,
    marginTop: -Spacing.two,
  },
  verifyBtn: {
    backgroundColor: PRIMARY_DARK,
    paddingVertical: Spacing.three,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: PRIMARY_DARK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    marginTop: Spacing.one,
  },
  verifyBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  demoBadge: {
    backgroundColor: 'rgba(31,191,156,0.1)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(31,191,156,0.25)',
  },
  demoBadgeText: {
    fontSize: 12,
    color: TEXT_SUB,
    textAlign: 'center',
  },
  securitySection: {
    flexDirection: 'row',
    marginHorizontal: Spacing.four,
    marginTop: Spacing.four,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    backgroundColor: 'rgba(31,191,156,0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(31,191,156,0.15)',
    gap: Spacing.three,
  },
  securityIcon: {
    fontSize: 20,
  },
  securityContent: {
    flex: 1,
  },
  securityTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: TEXT,
    marginBottom: Spacing.one,
  },
  securityDesc: {
    fontSize: 12,
    color: TEXT_SUB,
    lineHeight: 17,
  },
});
