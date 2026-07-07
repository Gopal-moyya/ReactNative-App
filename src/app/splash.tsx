import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PRIMARY = '#1FBF9C';
const PRIMARY_DARK = '#001D47';
const BG = '#FFFFFF';
const TEXT = '#001D47';
const TEXT_SUB = '#666666';

const { height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push('/login');
  };

  return (
    <View style={s.root}>
      {/* Gradient background */}
      <View style={[s.bgGrad, { backgroundColor: '#FFFFFF' }]} />
      {/* Decorative glow blobs */}
      <View style={[s.blob1, { backgroundColor: PRIMARY }]} />
      <View style={[s.blob2, { backgroundColor: PRIMARY_DARK }]} />

      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          {/* Logo/Branding Section */}
          <View style={s.logoSection}>
            <View style={s.logoOuterRing} />
            <View style={s.logoInner}>
              <Text style={s.logoRupee}>₹</Text>
            </View>
            <Text style={s.appName}>IQPRO</Text>
          </View>

          {/* Hero Content Section */}
          <View style={s.heroSection}>
            <Text style={s.headline}>
              Need some quick cash?{'\n'}
              <Text style={s.highlightText}>IQPRO it!</Text>
            </Text>
            <Text style={s.subtitle}>
              Instant loans, instant approval
            </Text>
          </View>

          {/* CTA Button Section */}
          <View style={s.ctaSection}>
            <Pressable style={s.getStartedBtn} onPress={handleGetStarted}>
              <Text style={s.getStartedText}>Get started</Text>
            </Pressable>
            <Text style={s.disclaimerText}>
              Fast approval • Minimal documentation
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  bgGrad: {
    ...StyleSheet.absoluteFill,
    // @ts-ignore – RN 0.74+ experimental gradient
    experimental_backgroundImage: 'linear-gradient(160deg, #FFFFFF 0%, #F0F5FF 60%, #EAF2FF 100%)',
  },
  blob1: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: PRIMARY,
    opacity: 0.05,
    top: -100,
    right: -100,
  },
  blob2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#6B28FF',
    opacity: 0.04,
    bottom: 140,
    left: -90,
  },
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Platform.select({ ios: 20, android: 40 }),
  },
  logoOuterRing: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 1.5,
    borderColor: 'rgba(31,191,156,0.3)',
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 0,
  },
  logoInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(31,191,156,0.25)',
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.8,
    shadowRadius: 24,
    elevation: 18,
    // @ts-ignore
    experimental_backgroundImage: 'linear-gradient(145deg, #1FBF9C 0%, #158A73 100%)',
  },
  logoRupee: {
    fontSize: 42,
    color: '#fff',
    fontWeight: '800',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: TEXT,
    letterSpacing: -0.5,
    marginTop: 16,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: {
    fontSize: 36,
    fontWeight: '700',
    color: TEXT,
    textAlign: 'center',
    lineHeight: 45,
    marginBottom: 12,
  },
  highlightText: {
    color: PRIMARY,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 16,
    color: TEXT_SUB,
    textAlign: 'center',
    lineHeight: 22,
  },
  ctaSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Platform.select({ ios: 20, android: 40 }),
  },
  getStartedBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: PRIMARY_DARK,
    backgroundColor: PRIMARY_DARK,
    shadowColor: PRIMARY_DARK,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 12,
  },
  getStartedText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  disclaimerText: {
    fontSize: 12,
    color: TEXT_SUB,
    textAlign: 'center',
  },
});
