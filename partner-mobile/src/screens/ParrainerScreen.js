import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { 
  UserPlus, 
  MapPin, 
  Phone, 
  Mail, 
  Compass, 
  Calendar, 
  ChevronRight, 
  ChevronDown, 
  CheckCircle, 
  TrendingUp, 
  Coins, 
  User
} from 'lucide-react-native';
import { dataService } from '../../shared/supabaseClient';
import { translations } from '../../shared/translations';

const { width } = Dimensions.get('window');

export default function ParrainerScreen({ partner, language }) {
  const t = translations[language] || translations.FR;
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [installType, setInstallType] = useState('standard');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Leads list
  const [leads, setLeads] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [expandedLeadId, setExpandedLeadId] = useState(null);

  useEffect(() => {
    loadData();
    window.addEventListener('mock-db-update', loadData);
    return () => window.removeEventListener('mock-db-update', loadData);
  }, []);

  const loadData = async () => {
    if (partner) {
      try {
        const leadsList = await dataService.getLeadsForPartner(partner.id);
        const allBookings = await dataService.getBookings();
        const bookingsList = allBookings.filter(b => b.partner_id === partner.id);
        
        setLeads(leadsList);
        setBookings(bookingsList);
      } catch (err) {
        console.error('Error loading partner referrals', err);
      }
    }
  };

  const handleAddLead = async () => {
    if (!firstName || !lastName || !phone || !address) {
      alert(t.form_required_err);
      return;
    }

    setIsSubmitting(true);
    
    try {
      await dataService.addLead({
        partner_id: partner.id,
        referee_first_name: firstName,
        referee_last_name: lastName,
        referee_phone: phone,
        referee_email: email,
        referee_address: address,
        installation_type: installType
      });

      setIsSubmitting(false);
      
      // Clear form
      setFirstName('');
      setLastName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setInstallType('standard');

      alert(t.form_success);
      loadData();
    } catch (err) {
      setIsSubmitting(false);
      console.error('Error submitting referral lead', err);
      const errMsg = err.message || String(err);
      alert(language === 'FR' 
        ? `Erreur lors de la soumission : ${errMsg}` 
        : `Error during submission: ${errMsg}`);
    }
  };

  const leadStatusSteps = [
    { key: 'formulaire_envoye', label: t.pipeline_form_sent },
    { key: 'contact_etabli', label: t.pipeline_contact },
    { key: 'visite_planifiee', label: t.pipeline_visit },
    { key: 'devis_signe', label: t.pipeline_signed },
    { key: 'installation_en_cours', label: t.pipeline_install },
    { key: 'prime_payee', label: t.pipeline_paid }
  ];

  const getStatusStepIndex = (status) => {
    return leadStatusSteps.findIndex(s => s.key === status);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'prime_payee': return '#10b981';
      case 'formulaire_envoye': return '#3b82f6';
      case 'visite_planifiee': return '#0ea5e9';
      case 'devis_signe': return '#eab308';
      default: return '#8b5cf6';
    }
  };

  if (!partner) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', paddingTop: 80 }]}>
        <UserPlus size={48} color="#0d9488" style={{ marginBottom: 20 }} />
        <Text style={[styles.screenHeader, { textAlign: 'center' }]}>{t.refer_title}</Text>
        <Text style={{ color: '#94a3b8', textAlign: 'center', marginTop: 10, paddingHorizontal: 20 }}>
          {language === 'FR' 
            ? 'Vous devez être connecté en tant que partenaire pour recommander un proche.' 
            : 'You must be logged in as a partner to refer a friend.'}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenHeader}>{t.refer_title}</Text>
      <Text style={styles.screenSub}>{t.refer_desc}</Text>

      {/* Referral submission form card */}
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <UserPlus size={20} color="#0d9488" />
          <Text style={styles.formHeaderTitle}>{t.form_referee}</Text>
        </View>

        <View style={styles.formRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.formLabel}>{t.form_fname}</Text>
            <TextInput 
              style={styles.formInput} 
              placeholder={language === 'FR' ? 'Prénom' : 'First Name'} 
              placeholderTextColor="#64748b"
              value={firstName}
              onChangeText={setFirstName}
            />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.formLabel}>{t.form_lname}</Text>
            <TextInput 
              style={styles.formInput} 
              placeholder={language === 'FR' ? 'Nom' : 'Last Name'} 
              placeholderTextColor="#64748b"
              value={lastName}
              onChangeText={setLastName}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>{t.form_phone}</Text>
          <TextInput 
            style={styles.formInput} 
            placeholder="+33 6 12 34 56 78" 
            placeholderTextColor="#64748b"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>{t.form_email}</Text>
          <TextInput 
            style={styles.formInput} 
            placeholder={language === 'FR' ? 'exemple@orange.fr' : 'example@domain.com'} 
            placeholderTextColor="#64748b"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>{t.form_address}</Text>
          <TextInput 
            style={styles.formInput} 
            placeholder={language === 'FR' ? 'Numéro, rue, ville' : 'Street number, street, city'} 
            placeholderTextColor="#64748b"
            value={address}
            onChangeText={setAddress}
          />
        </View>

        {/* Installation type selection cards */}
        <Text style={styles.formLabel}>{t.form_estimate}</Text>
        <View style={styles.installTypesRow}>
          {[
            { key: 'petite', val: t.form_est_petite },
            { key: 'standard', val: t.form_est_std },
            { key: 'complete', val: t.form_est_home },
            { key: 'pro', val: t.form_est_pro }
          ].map((item) => (
            <TouchableOpacity 
              key={item.key} 
              style={[styles.installTypeBtn, installType === item.key && styles.installTypeBtnActive]}
              onPress={() => setInstallType(item.key)}
            >
              <Text style={[styles.installTypeBtnText, installType === item.key && styles.installTypeBtnTextActive]}>
                {item.val}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={styles.submitBtn} 
          onPress={handleAddLead} 
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <UserPlus size={18} color="white" />
              <Text style={styles.submitBtnText}>{t.form_submit}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Booking Site Visits Scheduler timeline */}
      {bookings.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.booking_section} ({bookings.length})</Text>
          <View style={styles.bookingsList}>
            {bookings.map((b) => {
              const lead = leads.find(l => l.id === b.lead_id) || { referee_first_name: 'Filleul', referee_last_name: '' };
              return (
                <View key={b.id} style={styles.bookingCard}>
                  <View style={styles.bookingHeader}>
                    <Calendar size={18} color="#0ea5e9" />
                    <Text style={styles.bookingHeaderTitle}>{t.booking_header}</Text>
                  </View>
                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.bookingLabel}>{t.booking_referee}</Text>
                    <Text style={styles.bookingValue}>{lead.referee_first_name} {lead.referee_last_name}</Text>
                  </View>
                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.bookingLabel}>{t.booking_datetime}</Text>
                    <Text style={styles.bookingValue}>
                      {new Date(b.scheduled_at).toLocaleDateString(language === 'FR' ? 'fr-FR' : 'en-US')} {language === 'FR' ? 'à' : 'at'} {new Date(b.scheduled_at).toLocaleTimeString(language === 'FR' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.bookingLabel}>{t.booking_tech}</Text>
                    <Text style={styles.bookingValue}>{b.assigned_technician || t.booking_unassigned}</Text>
                  </View>
                  {b.notes && (
                    <View style={styles.bookingNotesContainer}>
                      <Text style={styles.bookingNotesText}>💡 {t.booking_notes} {b.notes}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Referrals tracking section */}
      <View style={[styles.section, { marginBottom: 60 }]}>
        <Text style={styles.sectionTitle}>{t.pipeline_section} ({leads.length})</Text>
        {leads.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t.pipeline_empty}</Text>
          </View>
        ) : (
          <View style={styles.leadsList}>
            {leads.map((l) => {
              const isExpanded = expandedLeadId === l.id;
              const currentStepIdx = getStatusStepIndex(l.status);
              const displayInstallType = l.installation_type === 'petite' ? t.form_est_petite : l.installation_type === 'standard' ? t.form_est_std : l.installation_type === 'complete' ? t.form_est_home : l.installation_type === 'pro' ? t.form_est_pro : l.installation_type;
              return (
                <View key={l.id} style={styles.leadCard}>
                  <TouchableOpacity 
                    style={styles.leadHeaderRow} 
                    onPress={() => setExpandedLeadId(isExpanded ? null : l.id)}
                    activeOpacity={0.8}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.leadName}>{l.referee_first_name} {l.referee_last_name}</Text>
                      <Text style={styles.leadDetails}>{displayInstallType} • {t.pipeline_commission} {l.commission_amount} €</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(l.status) + '15' }]}>
                        <Text style={[styles.statusBadgeText, { color: getStatusColor(l.status) }]}>
                          {leadStatusSteps.find(s => s.key === l.status)?.label || l.status}
                        </Text>
                      </View>
                      {isExpanded ? <ChevronDown size={18} color="#94a3b8" /> : <ChevronRight size={18} color="#94a3b8" />}
                    </View>
                  </TouchableOpacity>

                  {/* Expandable status timeline tracking */}
                  {isExpanded && (
                    <View style={styles.leadTimeline}>
                      <Text style={styles.timelineLabel}>{t.pipeline_timeline}</Text>
                      <View style={styles.timelineSteps}>
                        {leadStatusSteps.map((step, idx) => {
                          const isCompleted = idx <= currentStepIdx;
                          const isCurrent = idx === currentStepIdx;
                          return (
                            <View key={step.key} style={styles.timelineItem}>
                              <View style={styles.timelineDotColumn}>
                                <View style={[
                                  styles.timelineDot, 
                                  isCompleted && styles.timelineDotCompleted,
                                  isCurrent && styles.timelineDotCurrent
                                ]}>
                                  {isCompleted && <CheckCircle size={10} color="white" />}
                                </View>
                                {idx < leadStatusSteps.length - 1 && (
                                  <View style={[styles.timelineLine, idx < currentStepIdx && styles.timelineLineCompleted]} />
                                )}
                              </View>
                              <View style={styles.timelineTextColumn}>
                                <Text style={[
                                  styles.timelineStepLabel, 
                                  isCompleted && styles.timelineStepLabelCompleted,
                                  isCurrent && styles.timelineStepLabelCurrent
                                ]}>
                                  {step.label}
                                </Text>
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* Bottom Padding */}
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
  formCard: {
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
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  formHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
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
  installTypesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  installTypeBtn: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  installTypeBtnActive: {
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    borderColor: '#0d9488',
  },
  installTypeBtnText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  installTypeBtnTextActive: {
    color: '#0d9488',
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
  section: {
    marginTop: 36,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 16,
  },
  bookingsList: {
    flexDirection: 'column',
    gap: 16,
  },
  bookingCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(14, 165, 233, 0.25)',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  bookingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.04)',
    paddingBottom: 10,
  },
  bookingHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0ea5e9',
  },
  bookingDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bookingLabel: {
    fontSize: 13,
    color: '#475569',
  },
  bookingValue: {
    fontSize: 13,
    color: '#0f172a',
    fontWeight: '600',
  },
  bookingNotesContainer: {
    backgroundColor: 'rgba(14, 165, 233, 0.06)',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  bookingNotesText: {
    color: '#38bdf8',
    fontSize: 12,
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
  },
  emptyText: {
    color: '#475569',
    fontSize: 14,
    textAlign: 'center',
  },
  leadsList: {
    flexDirection: 'column',
    gap: 12,
  },
  leadCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  leadHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  leadName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  leadDetails: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
    textTransform: 'capitalize',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  leadTimeline: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.04)',
    padding: 20,
  },
  timelineLabel: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 16,
  },
  timelineSteps: {
    flexDirection: 'column',
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 48,
  },
  timelineDotColumn: {
    width: 20,
    alignItems: 'center',
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  timelineDotCompleted: {
    backgroundColor: '#10b981',
  },
  timelineDotCurrent: {
    backgroundColor: '#0ea5e9',
    borderWidth: 2,
    borderColor: 'white',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.08)',
    marginVertical: -2,
  },
  timelineLineCompleted: {
    backgroundColor: '#10b981',
  },
  timelineTextColumn: {
    flex: 1,
    paddingLeft: 16,
    justifyContent: 'flex-start',
    marginTop: -2,
  },
  timelineStepLabel: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
  },
  timelineStepLabelCompleted: {
    color: '#0f172a',
  },
  timelineStepLabelCurrent: {
    color: '#0ea5e9',
    fontWeight: '700',
  },
});
