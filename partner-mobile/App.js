import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  Modal,
  Dimensions,
  ActivityIndicator,
  TextInput,
  ScrollView
} from 'react-native';
import { Fingerprint, Lock, ShieldCheck, Sparkles, X, Mail, User, Phone } from 'lucide-react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { mockDb } from './shared/mockDb';
import { dataService } from './shared/supabaseClient';
import { translations } from './shared/translations';
import BookingWizard from './src/screens/BookingWizard';

const { width } = Dimensions.get('window');

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(false);
  const [currentPartner, setCurrentPartner] = useState(null);
  const [language, setLanguage] = useState('FR');
  const [showBookingFlow, setShowBookingFlow] = useState(false);
  const [referredByPartner, setReferredByPartner] = useState(null);
  const [initialTab, setInitialTab] = useState('Accueil');
  const [authMode, setAuthMode] = useState('login'); // 'login', 'signup', 'forgot', 'reset'
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Helper to parse ref parameter from window.location
  const getReferralCodeFromUrl = () => {
    if (typeof window !== 'undefined' && window.location) {
      const params = new URLSearchParams(window.location.search);
      return params.get('ref');
    }
    return null;
  };

  // Set default partner on load, and detect active referral code
  useEffect(() => {
    // Parse referral code first
    const refCode = getReferralCodeFromUrl();
    if (refCode) {
      const loadReferredPartner = async () => {
        try {
          const profilesList = await mockDb.getProfiles();
          const match = profilesList.find(p => p.referral_code.toUpperCase() === refCode.toUpperCase());
          if (match) {
            setReferredByPartner(match);
            // Delight client: Bypasses authentication, registers as Guest Client, and opens Book tab!
            setCurrentPartner(null);
            setIsAuthenticated(true);
            setInitialTab('Réserver');
          } else {
            // Fallback to normal partner loading
            loadDefaultPartner();
          }
        } catch (e) {
          console.error('Error looking up referred partner', e);
          loadDefaultPartner();
        }
      };
      loadReferredPartner();
    } else {
      loadDefaultPartner();
    }

    // Check if URL is reset password recovery URL
    if (typeof window !== 'undefined' && window.location) {
      if (window.location.pathname.includes('reset-password') || window.location.hash.includes('type=recovery')) {
        setAuthMode('reset');
      }
    }
  }, []);

  const loadDefaultPartner = () => {
    const profiles = mockDb.getProfiles();
    const lucas = profiles.find(p => p.email.includes('lucas'));
    setCurrentPartner(lucas || profiles[0]);
  };

  const handleAuthSubmit = async () => {
    setAuthError('');
    if (authMode === 'forgot') {
      if (!emailInput) {
        setAuthError(language === 'FR' ? 'Veuillez saisir votre adresse email.' : 'Please enter your email address.');
        return;
      }
      setAuthLoading(true);
      try {
        await dataService.resetPassword(emailInput);
        alert(language === 'FR'
          ? 'Email de réinitialisation envoyé ! Vérifiez votre boîte de réception.'
          : 'Password reset email sent! Check your inbox.');
        setAuthMode('login');
      } catch (err) {
        console.error(err);
        setAuthError(err.message || String(err));
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (authMode === 'reset') {
      if (!passwordInput) {
        setAuthError(language === 'FR' ? 'Veuillez saisir votre nouveau mot de passe.' : 'Please enter your new password.');
        return;
      }
      setAuthLoading(true);
      try {
        await dataService.updatePassword(passwordInput);
        alert(language === 'FR'
          ? 'Mot de passe mis à jour avec succès ! Vous pouvez maintenant vous connecter.'
          : 'Password successfully updated! You can now log in.');
        setAuthMode('login');
        if (typeof window !== 'undefined' && window.history) {
          const newUrl = window.location.origin + window.location.pathname.replace('/reset-password', '');
          window.history.replaceState({}, document.title, newUrl);
        }
      } catch (err) {
        console.error(err);
        setAuthError(err.message || String(err));
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!emailInput || !passwordInput) {
      setAuthError(language === 'FR' ? 'Veuillez renseigner un email et un mot de passe.' : 'Please fill email and password.');
      return;
    }
    if (authMode === 'signup' && (!nameInput || !phoneInput)) {
      setAuthError(language === 'FR' ? 'Veuillez renseigner tous les champs requis.' : 'Please fill all required fields.');
      return;
    }

    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        const response = await dataService.signIn(emailInput, passwordInput);
        setCurrentPartner(response.profile);
        setIsAuthenticated(true);
      } else {
        await dataService.signUp(emailInput, passwordInput, nameInput, phoneInput);
        try {
          // Seamless Auto-Login since email confirmation is not required!
          const loginResponse = await dataService.signIn(emailInput, passwordInput);
          setCurrentPartner(loginResponse.profile);
          setIsAuthenticated(true);
          alert(language === 'FR' 
            ? 'Votre compte de parrainage ClimAir a été créé et activé avec succès !' 
            : 'Your ClimAir referral account has been successfully created and activated!');
        } catch (loginErr) {
          console.warn("Auto-login failed:", loginErr);
          if (loginErr.message?.toLowerCase().includes('confirm') || loginErr.message?.toLowerCase().includes('verification')) {
            alert(language === 'FR'
              ? 'Votre compte de parrainage ClimAir a été créé ! Un email de confirmation a été envoyé. Veuillez confirmer votre adresse email pour vous connecter.'
              : 'Your ClimAir referral account was created! A confirmation email has been sent. Please confirm your email address to log in.');
            setAuthMode('login');
            setAuthError('');
          } else {
            throw loginErr;
          }
        }
      }
    } catch (err) {
      console.error(err);
      setAuthError(err.message || String(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await dataService.signOut();
    } catch (e) {
      console.error('Sign out error', e);
    }
    setIsAuthenticated(false);
    setEmailInput('');
    setPasswordInput('');
    setNameInput('');
    setPhoneInput('');
    setCurrentPartner(null);
    setReferredByPartner(null);
    setInitialTab('Accueil');
    setAuthMode('login');
    // Clear URL parameters so they don't get trapped in referral mode on reload
    if (typeof window !== 'undefined' && window.history) {
      const newUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  };

  const t = translations[language];

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#090d16" />
        
        {/* Localization Header Panel */}
        <View style={styles.authHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.logoDot} />
            <Text style={styles.logoText}>ClimAir</Text>
          </View>
          
          {/* Flag Toggle Pills */}
          <View style={styles.langContainer}>
            <TouchableOpacity 
              style={[styles.langBtn, language === 'FR' && styles.langBtnActive]} 
              onPress={() => setLanguage('FR')}
            >
              <Text style={[styles.langBtnText, language === 'FR' && styles.langBtnTextActive]}>FR 🇫🇷</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.langBtn, language === 'EN' && styles.langBtnActive]} 
              onPress={() => setLanguage('EN')}
            >
              <Text style={[styles.langBtnText, language === 'EN' && styles.langBtnTextActive]}>EN 🇬🇧</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollAuthContainer} showsVerticalScrollIndicator={false} style={{ width: '100%' }}>
          {/* Auth Toggles */}
          {authMode !== 'forgot' && authMode !== 'reset' && (
            <View style={styles.authTogglesRow}>
              <TouchableOpacity 
                style={[styles.authToggleBtn, authMode === 'login' && styles.authToggleBtnActive]}
                onPress={() => { setAuthMode('login'); setAuthError(''); }}
              >
                <Text style={[styles.authToggleText, authMode === 'login' && styles.authToggleTextActive]}>
                  {language === 'FR' ? 'Connexion' : 'Sign In'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.authToggleBtn, authMode === 'signup' && styles.authToggleBtnActive]}
                onPress={() => { setAuthMode('signup'); setAuthError(''); }}
              >
                <Text style={[styles.authToggleText, authMode === 'signup' && styles.authToggleTextActive]}>
                  {language === 'FR' ? 'Inscription' : 'Sign Up'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.authIntro}>
            <Text style={styles.authTitle}>
              {authMode === 'login' 
                ? (language === 'FR' ? 'Ravi de vous revoir' : 'Welcome back')
                : authMode === 'signup'
                ? (language === 'FR' ? 'Devenir Partenaire' : 'Become a Partner')
                : authMode === 'forgot'
                ? (language === 'FR' ? 'Réinitialisation' : 'Reset Password')
                : (language === 'FR' ? 'Nouveau Mot de Passe' : 'New Password')}
            </Text>
            <Text style={styles.authSubtitle}>
              {authMode === 'login'
                ? (language === 'FR' ? 'Connectez-vous pour suivre vos filleuls et primes.' : 'Log in to track your referrals and rewards.')
                : authMode === 'signup'
                ? (language === 'FR' ? 'Créez votre compte parrain en 30 secondes.' : 'Create your partner account in 30 seconds.')
                : authMode === 'forgot'
                ? (language === 'FR' ? 'Saisissez votre email pour recevoir le lien de réinitialisation.' : 'Enter your email to receive a password reset link.')
                : (language === 'FR' ? 'Définissez votre nouveau mot de passe de connexion.' : 'Set your new login password.')}
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.authFormCard}>
            {authError ? (
              <View style={styles.authErrorBox}>
                <Text style={styles.authErrorText}>{authError}</Text>
              </View>
            ) : null}

            {authMode === 'signup' && (
              <>
                <Text style={styles.formLabel}>{language === 'FR' ? 'Nom Complet *' : 'Full Name *'}</Text>
                <View style={styles.inputWrapper}>
                  <User size={16} color="#0d9488" />
                  <TextInput
                    style={styles.formInput}
                    placeholder={language === 'FR' ? 'Lucas Martin' : 'John Doe'}
                    placeholderTextColor="#475569"
                    value={nameInput}
                    onChangeText={setNameInput}
                  />
                </View>

                <Text style={styles.formLabel}>{language === 'FR' ? 'Téléphone *' : 'Phone *'}</Text>
                <View style={styles.inputWrapper}>
                  <Phone size={16} color="#0d9488" />
                  <TextInput
                    style={styles.formInput}
                    placeholder="+33 6 12 34 56 78"
                    placeholderTextColor="#475569"
                    keyboardType="phone-pad"
                    value={phoneInput}
                    onChangeText={setPhoneInput}
                  />
                </View>
              </>
            )}

            {authMode !== 'reset' && (
              <>
                <Text style={styles.formLabel}>{language === 'FR' ? 'Email *' : 'Email *'}</Text>
                <View style={styles.inputWrapper}>
                  <Mail size={16} color="#0d9488" />
                  <TextInput
                    style={styles.formInput}
                    placeholder="exemple@email.com"
                    placeholderTextColor="#475569"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={emailInput}
                    onChangeText={setEmailInput}
                  />
                </View>
              </>
            )}

            {authMode !== 'forgot' && (
              <>
                <Text style={styles.formLabel}>
                  {authMode === 'reset' 
                    ? (language === 'FR' ? 'Nouveau mot de passe *' : 'New Password *')
                    : (language === 'FR' ? 'Mot de passe *' : 'Password *')}
                </Text>
                <View style={styles.inputWrapper}>
                  <Lock size={16} color="#0d9488" />
                  <TextInput
                    style={styles.formInput}
                    placeholder="••••••••"
                    placeholderTextColor="#475569"
                    secureTextEntry={true}
                    autoCapitalize="none"
                    value={passwordInput}
                    onChangeText={setPasswordInput}
                  />
                </View>
              </>
            )}

            {authMode === 'login' && (
              <TouchableOpacity 
                style={{ alignSelf: 'flex-end', marginTop: -10, marginBottom: 20 }}
                onPress={() => { setAuthMode('forgot'); setAuthError(''); }}
              >
                <Text style={{ color: '#0d9488', fontSize: 13, fontWeight: '600' }}>
                  {language === 'FR' ? 'Mot de passe oublié ?' : 'Forgot Password?'}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              style={styles.authBtn} 
              onPress={handleAuthSubmit}
              disabled={authLoading}
            >
              {authLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.authBtnText}>
                  {authMode === 'login' 
                    ? (language === 'FR' ? 'Se Connecter' : 'Log In') 
                    : authMode === 'signup'
                    ? (language === 'FR' ? 'Créer mon Compte' : 'Register Now')
                    : authMode === 'forgot'
                    ? (language === 'FR' ? 'Réinitialiser' : 'Send Reset Link')
                    : (language === 'FR' ? 'Enregistrer' : 'Update Password')}
                </Text>
              )}
            </TouchableOpacity>

            {(authMode === 'forgot' || authMode === 'reset') && (
              <TouchableOpacity 
                style={{ alignSelf: 'center', marginTop: 16 }}
                onPress={() => { setAuthMode('login'); setAuthError(''); }}
              >
                <Text style={{ color: '#94a3b8', fontSize: 13, fontWeight: '600' }}>
                  {language === 'FR' ? 'Retour à la connexion' : 'Back to Login'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>

        {/* Guest Booking Flow Modal Overlay */}
        <BookingWizard 
          visible={showBookingFlow} 
          onClose={() => setShowBookingFlow(false)} 
          language={language} 
          referredByPartner={referredByPartner}
        />
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
      <AppNavigator 
        partner={currentPartner} 
        onLogout={handleLogout} 
        onUpdatePartner={async () => {
          if (currentPartner) {
            const fresh = await dataService.getProfile(currentPartner.id);
            setCurrentPartner(fresh);
          }
        }}
        language={language}
        setLanguage={setLanguage}
        referredByPartner={referredByPartner}
        initialTab={initialTab}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  authHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 4,
    marginTop: 20,
  },
  logoDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0d9488',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  langContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  langBtnActive: {
    borderColor: '#0d9488',
    backgroundColor: 'rgba(13, 148, 136, 0.12)',
  },
  langBtnText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '700',
  },
  langBtnTextActive: {
    color: '#0d9488',
  },
  scrollAuthContainer: {
    width: '100%',
    paddingHorizontal: 4,
    paddingBottom: 40,
    alignItems: 'center',
  },
  authTogglesRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: 12,
    padding: 4,
    width: '100%',
    marginBottom: 24,
    marginTop: 20,
  },
  authToggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  authToggleBtnActive: {
    backgroundColor: '#0d9488',
  },
  authToggleText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
  authToggleTextActive: {
    color: 'white',
  },
  authIntro: {
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  authTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 12,
    textAlign: 'center',
  },
  authSubtitle: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
  },
  authFormCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  authErrorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    width: '100%',
  },
  authErrorText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  formInput: {
    flex: 1,
    color: '#0f172a',
    fontSize: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 20,
    width: '100%',
  },
  authBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    backgroundColor: '#0d9488',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#0d9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    marginTop: 8,
  },
  authBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  guestBookingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    backgroundColor: 'rgba(13, 148, 136, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(13, 148, 136, 0.2)',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  guestBookingBtnText: {
    color: '#0d9488',
    fontSize: 15,
    fontWeight: '700',
  },
});
