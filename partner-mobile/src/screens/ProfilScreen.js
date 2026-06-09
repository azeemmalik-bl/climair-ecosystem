import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Clipboard,
  ActivityIndicator
} from 'react-native';
import { 
  User, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle, 
  Copy, 
  Check, 
  LogOut,
  Coins,
  Clock
} from 'lucide-react-native';
import { dataService } from '../../shared/supabaseClient';
import { translations } from '../../shared/translations';

export default function ProfilScreen({ partner, onLogout, onUpdatePartner, language }) {
  const t = translations[language] || translations.FR;
  const [iban, setIban] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Statistics
  const [stats, setStats] = useState({ paid: 0, pending: 0 });

  useEffect(() => {
    if (partner) {
      setIban(partner.iban || '');
      calculateCommissions();
    }
    
    window.addEventListener('mock-db-update', calculateCommissions);
    return () => window.removeEventListener('mock-db-update', calculateCommissions);
  }, [partner]);

  const calculateCommissions = async () => {
    if (!partner) return;
    try {
      const leads = await dataService.getLeadsForPartner(partner.id);
      let paid = 0;
      let pending = 0;
      
      leads.forEach(l => {
        if (l.status === 'prime_payee') {
          paid += Number(l.commission_amount);
        } else {
          pending += Number(l.commission_amount);
        }
      });

      setStats({ paid, pending });
    } catch (err) {
      console.error('Error calculating partner commissions', err);
    }
  };

  const copyCode = () => {
    Clipboard.setString(partner?.referral_code || 'LUCAS50');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSubmitIban = async () => {
    if (!iban.trim() || iban.length < 15) {
      alert(t.profile_iban_err);
      return;
    }

    setIsSubmitting(true);
    
    try {
      await dataService.updateProfile(partner.id, {
        iban: iban.trim(),
        kyc_status: 'pending',
        kyc_feedback: ''
      });
      
      setIsSubmitting(false);
      alert(t.profile_iban_success);
      
      // Notify root app to reload session
      onUpdatePartner();
    } catch (err) {
      setIsSubmitting(false);
      console.error('Error submitting partner IBAN', err);
      alert(language === 'FR' ? 'Erreur lors de l\'enregistrement de votre IBAN.' : 'Error saving your IBAN.');
    }
  };

  const getKycBanner = () => {
    switch (partner?.kyc_status) {
      case 'approved':
        return (
          <View style={[styles.kycBanner, styles.kycBannerApproved]}>
            <CheckCircle size={18} color="#10b981" />
            <Text style={styles.kycBannerTextApproved}>{t.kyc_approved}</Text>
          </View>
        );
      case 'pending':
        return (
          <View style={[styles.kycBanner, styles.kycBannerPending]}>
            <Clock size={18} color="#f59e0b" />
            <Text style={styles.kycBannerTextPending}>{t.kyc_pending}</Text>
          </View>
        );
      case 'rejected':
        return (
          <View style={[styles.kycBanner, styles.kycBannerRejected]}>
            <AlertTriangle size={18} color="#ef4444" />
            <View style={{ flex: 1 }}>
              <Text style={styles.kycBannerTextRejected}>{t.kyc_rejected}</Text>
              {partner.kyc_feedback ? (
                <Text style={styles.kycBannerFeedback}>{t.kyc_rejected_reason} {partner.kyc_feedback}</Text>
              ) : null}
            </View>
          </View>
        );
      default:
        // Just-in-Time Prompt: If they have pending commission, prompt them aggressively!
        if (stats.pending > 0) {
          return (
            <View style={[styles.kycBanner, styles.kycBannerJit]}>
              <AlertTriangle size={20} color="#ea580c" />
              <View style={{ flex: 1 }}>
                <Text style={styles.kycBannerTextJit}>{t.kyc_jit_title}</Text>
                <Text style={styles.kycBannerDescJit}>{t.kyc_jit_desc}</Text>
              </View>
            </View>
          );
        }
        return null;
    }
  };

  if (!partner) {
    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenHeader}>{language === 'FR' ? 'Espace Client' : 'Client Hub'}</Text>
        <Text style={styles.screenSub}>{language === 'FR' ? 'Planifiez et suivez vos installations' : 'Schedule and track your installations'}</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>G</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>{language === 'FR' ? 'Client Invité' : 'Guest Client'}</Text>
              <Text style={styles.profileEmail}>{language === 'FR' ? 'Mode Réservation Directe' : 'Direct Booking Mode'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bankCard}>
          <View style={styles.bankHeader}>
            <Coins size={20} color="#0d9488" />
            <Text style={styles.bankTitle}>{language === 'FR' ? 'Gagnez jusqu\'à 500€ !' : 'Earn up to 500€!'}</Text>
          </View>
          <Text style={styles.bankDesc}>
            {language === 'FR' 
              ? 'Rejoignez le programme de parrainage ClimAir ! Partagez vos propres liens et gagnez 2% de commission sur chaque installation réussie.'
              : 'Join the ClimAir referral program! Share your own referral links and earn 2% commission on every successful installation.'}
          </Text>
          <TouchableOpacity style={styles.submitBtn} onPress={onLogout}>
            <User size={18} color="white" />
            <Text style={styles.submitBtnText}>{language === 'FR' ? 'Créer un Compte Partenaire' : 'Become a Partner'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <LogOut size={16} color="#ef4444" />
          <Text style={styles.logoutBtnText}>{language === 'FR' ? 'Quitter l\'application' : 'Exit Application'}</Text>
        </TouchableOpacity>

        <View style={{ height: 60 }} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenHeader}>{t.profile_title}</Text>
      <Text style={styles.screenSub}>{t.profile_sub}</Text>

      {/* Just-in-Time KYC Warning Banner */}
      {getKycBanner()}

      {/* Profile Info card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {partner?.full_name ? partner.full_name.split(' ').map(n => n[0]).join('') : 'PA'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{partner?.full_name}</Text>
            <Text style={styles.profileEmail}>{partner?.email}</Text>
          </View>
        </View>

        {/* Copy Referral Code */}
        <View style={styles.codeBox}>
          <View>
            <Text style={styles.codeBoxLabel}>{t.profile_code_label}</Text>
            <Text style={styles.codeBoxVal}>{partner?.referral_code || 'LUCAS50'}</Text>
          </View>
          <TouchableOpacity 
            style={[styles.codeCopyBtn, { backgroundColor: copiedCode ? '#10b981' : 'rgba(0,0,0,0.06)' }]} 
            onPress={copyCode}
          >
            {copiedCode ? <Check size={16} color="white" /> : <Copy size={16} color="#0f172a" />}
          </TouchableOpacity>
        </View>
      </View>

      {/* Statistics counters */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={[styles.statIconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
            <Coins size={20} color="#10b981" />
          </View>
          <Text style={styles.statLabel}>{t.profile_paid_commission}</Text>
          <Text style={[styles.statVal, { color: '#10b981' }]}>{stats.paid} €</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIconCircle, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}>
            <Clock size={20} color="#f59e0b" />
          </View>
          <Text style={styles.statLabel}>{t.profile_pending_commission}</Text>
          <Text style={[styles.statVal, { color: '#f59e0b' }]}>{stats.pending} €</Text>
        </View>
      </View>

      {/* Bank info form (IBAN submissions) */}
      <View style={styles.bankCard}>
        <View style={styles.bankHeader}>
          <CreditCard size={20} color="#0d9488" />
          <Text style={styles.bankTitle}>{t.profile_bank_header}</Text>
        </View>
        <Text style={styles.bankDesc}>
          {t.profile_bank_desc}
        </Text>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>{t.profile_iban_label}</Text>
          <TextInput 
            style={[
              styles.formInput,
              partner?.kyc_status === 'pending' || partner?.kyc_status === 'approved' ? styles.formInputDisabled : null
            ]} 
            placeholder="FR76 3000 ..." 
            placeholderTextColor="#64748b"
            value={iban}
            onChangeText={setIban}
            editable={partner?.kyc_status !== 'pending' && partner?.kyc_status !== 'approved'}
          />
        </View>

        {partner?.kyc_status === 'none' || partner?.kyc_status === 'rejected' ? (
          <TouchableOpacity 
            style={styles.submitBtn} 
            onPress={handleSubmitIban}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Check size={18} color="white" />
                <Text style={styles.submitBtnText}>{t.profile_iban_submit}</Text>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.disabledBanner}>
            <CheckCircle size={16} color="#94a3b8" />
            <Text style={styles.disabledBannerText}>{t.profile_iban_locked}</Text>
          </View>
        )}
      </View>

      {/* Log out */}
      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <LogOut size={16} color="#ef4444" />
        <Text style={styles.logoutBtnText}>{t.profile_logout}</Text>
      </TouchableOpacity>

      {/* Bottom padding */}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  screenHeader: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0f172a',
    fontFamily: 'Outfit',
  },
  screenSub: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
    marginBottom: 24,
  },
  kycBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  kycBannerApproved: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  kycBannerTextApproved: {
    color: '#059669',
    fontSize: 13,
    fontWeight: '600',
  },
  kycBannerPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  kycBannerTextPending: {
    color: '#d97706',
    fontSize: 13,
    fontWeight: '600',
  },
  kycBannerRejected: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  kycBannerTextRejected: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '700',
  },
  kycBannerFeedback: {
    color: '#991b1b',
    fontSize: 12,
    marginTop: 2,
  },
  kycBannerJit: {
    backgroundColor: 'rgba(234, 88, 12, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(234, 88, 12, 0.25)',
  },
  kycBannerTextJit: {
    color: '#c2410c',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  kycBannerDescJit: {
    color: '#ea580c',
    fontSize: 12,
    lineHeight: 18,
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0d9488',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  profileEmail: {
    fontSize: 13,
    color: '#475569',
    marginTop: 2,
  },
  codeBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.02)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  codeBoxLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 1,
  },
  codeBoxVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0d9488',
    marginTop: 2,
  },
  codeCopyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  statIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  statVal: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 6,
    fontFamily: 'Outfit',
  },
  bankCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 20,
    padding: 24,
    marginTop: 24,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  bankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  bankTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  bankDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: '#0f172a',
    fontSize: 14,
  },
  formInputDisabled: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    color: '#64748b',
    borderColor: 'rgba(0,0,0,0.04)',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0d9488',
    borderRadius: 10,
    paddingVertical: 14,
  },
  submitBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  disabledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: 10,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  disabledBannerText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 32,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: 12,
    paddingVertical: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.04)',
  },
  logoutBtnText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '700',
  },
});
