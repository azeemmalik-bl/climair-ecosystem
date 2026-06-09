import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  TextInput, 
  ScrollView, 
  ActivityIndicator,
  Dimensions,
  SafeAreaView
} from 'react-native';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Calculator, 
  Thermometer, 
  Zap, 
  Truck, 
  Calendar, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  Plus, 
  Minus 
} from 'lucide-react-native';
import { dataService } from '../../shared/supabaseClient';
import { translations } from '../../shared/translations';

const { width, height } = Dimensions.get('window');

export default function BookingWizard({ visible, onClose, language, referredByPartner, inline = false }) {
  const t = translations[language] || translations.FR;
  
  // Wizard steps: 1 = Surface, 2 = Options/Extras, 3 = Coordinates, 4 = Planning, 5 = Receipt
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form selections & inputs
  const [selectedSurface, setSelectedSurface] = useState(35); // Default 35m²
  const [extraMeters, setExtraMeters] = useState(0);
  const [raccordement, setRaccordement] = useState(false);
  const [deplacement, setDeplacement] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('AM'); // AM (08h-12h) or PM (14h-18h)

  const [bookingRef, setBookingRef] = useState('');

  // Pricing constants
  const surfacePrices = {
    20: 1100,
    35: 1390,
    50: 1780,
    70: 2500
  };

  const getBasePrice = () => surfacePrices[selectedSurface] || 1390;
  
  const getExtrasPrice = () => {
    let price = 0;
    price += extraMeters * 26;
    if (raccordement) price += 125;
    if (deplacement) price += 120;
    return price;
  };

  const getTotalPrice = () => getBasePrice() + getExtrasPrice();

  const handleNextStep = () => {
    if (step === 3) {
      if (!firstName || !lastName || !phone || !address) {
        alert(language === 'FR' ? 'Veuillez remplir tous les champs obligatoires (*)' : 'Please fill all required fields (*)');
        return;
      }
    }
    if (step === 4) {
      if (!selectedDate) {
        alert(language === 'FR' ? 'Veuillez sélectionner une date' : 'Please select a date');
        return;
      }
      handleConfirmBooking();
      return;
    }
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => prev - 1);
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    try {
      // 1. Map dynamic surface sizes to internal installation_types
      let installationType = 'standard';
      if (selectedSurface === 20) installationType = 'petite';
      else if (selectedSurface === 35) installationType = 'standard';
      else if (selectedSurface === 50) installationType = 'complete';
      else if (selectedSurface === 70) installationType = 'pro';

      // 2. Create Lead in database (link to partner if referred!)
      const leadResult = await dataService.addLead({
        partner_id: referredByPartner ? referredByPartner.id : null,
        referee_first_name: firstName,
        referee_last_name: lastName,
        referee_phone: phone,
        referee_email: email,
        referee_address: address,
        installation_type: installationType,
        source: 'app_booking'
      });

      // 3. Format booking notes detailing client selections
      const optionNotes = [];
      if (extraMeters > 0) optionNotes.push(`Liaison supp.: ${extraMeters}m (+${extraMeters * 26}€)`);
      if (raccordement) optionNotes.push('Raccordement tableau (+125€)');
      if (deplacement) optionNotes.push('Déplacement zone éloignée (+120€)');
      const noteDetails = `Réservation directe client.\nOptions: ${optionNotes.join(', ') || 'Aucune'}\nTotal estimé: ${getTotalPrice()} € TTC.`;

      // 4. Create Booking linked to the new lead
      const scheduledDateTime = new Date(`${selectedDate}T${selectedTimeSlot === 'AM' ? '09:00:00' : '14:00:00'}`).toISOString();
      await dataService.addBooking({
        lead_id: leadResult.id,
        partner_id: referredByPartner ? referredByPartner.id : null,
        scheduled_at: scheduledDateTime,
        notes: noteDetails,
        assigned_technician: ''
      });

      // 5. Generate random reference ID and display receipt
      setBookingRef(`CLIM-${Math.floor(1000 + Math.random() * 9000)}`);
      setIsSubmitting(false);
      setStep(5);
    } catch (err) {
      setIsSubmitting(false);
      console.error('Error saving guest installation booking', err);
      const errMsg = err?.message || err?.details || String(err);
      alert((language === 'FR' ? 'Erreur lors de la réservation : ' : 'Booking error: ') + errMsg);
    }
  };

  const getFutureDates = () => {
    const dates = [];
    const localeStr = language === 'FR' ? 'fr-FR' : 'en-US';
    for (let i = 1; i <= 6; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      // Skip Sundays
      if (d.getDay() === 0) continue;
      
      const dayName = d.toLocaleDateString(localeStr, { weekday: 'short' });
      const dayNum = d.getDate();
      const monthName = d.toLocaleDateString(localeStr, { month: 'short' });
      const isoDate = d.toISOString().split('T')[0];
      
      dates.push({ dayName, dayNum, monthName, isoDate });
    }
    return dates;
  };

  if (!visible && !inline) return null;

  const content = (
    <SafeAreaView style={[styles.modalContainer, inline && { paddingTop: 0 }]}>
      {/* Header bar */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={styles.headerIcon}>
            <Sparkles size={16} color="#0d9488" />
          </View>
          <Text style={styles.headerTitle}>{t.booking_flow_title}</Text>
        </View>
        {step < 5 && !inline && (
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <X size={20} color="#475569" />
          </TouchableOpacity>
        )}
      </View>

        {/* Dynamic Stepper Progress Indicator */}
        {step < 5 && (
          <View style={styles.stepperContainer}>
            {[1, 2, 3, 4].map(idx => {
              const isActive = step === idx;
              const isCompleted = idx < step;
              return (
                <View key={idx} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={[
                    styles.stepCircle,
                    isActive && styles.stepCircleActive,
                    isCompleted && styles.stepCircleCompleted
                  ]}>
                    {isCompleted ? (
                      <CheckCircle2 size={16} color="white" />
                    ) : (
                      <Text style={[styles.stepNum, isActive && styles.stepNumActive]}>{idx}</Text>
                    )}
                  </View>
                  {idx < 4 && (
                    <View style={[
                      styles.stepLine,
                      idx < step && styles.stepLineCompleted
                    ]} />
                  )}
                </View>
              );
            })}
          </View>
        )}

        <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
          {/* Active Referral Partner Alert Banner */}
          {referredByPartner && (
            <View style={styles.referralAlertBanner}>
              <Sparkles size={14} color="#0d9488" />
              <Text style={styles.referralAlertText}>
                {language === 'FR' 
                  ? `Félicitations ! Vous êtes parrainé par ${referredByPartner.full_name}. Vos avantages s'appliqueront automatiquement.` 
                  : `Congratulations! You are referred by ${referredByPartner.full_name}. Your referral benefits will be applied automatically.`}
              </Text>
            </View>
          )}

          {/* STEP 1: Surface Area Selector */}
          {step === 1 && (
            <View style={styles.stepBody}>
              <Text style={styles.stepLabel}>{t.booking_surface_label}</Text>
              <Text style={styles.stepDesc}>{t.booking_flow_sub}</Text>
              
              <View style={styles.surfacesGrid}>
                {[
                  { size: 20, desc: 'Chambre / Studio', descEn: 'Bedroom / Studio' },
                  { size: 35, desc: 'Grand Salon / T2', descEn: 'Living Room / 1 Bed' },
                  { size: 50, desc: 'Maison Standard / T3', descEn: 'Standard House / 2 Bed' },
                  { size: 70, desc: 'Grande Maison / T4', descEn: 'Large House / 3 Bed' }
                ].map(item => {
                  const isSel = selectedSurface === item.size;
                  return (
                    <TouchableOpacity
                      key={item.size}
                      style={[styles.surfaceCard, isSel && styles.surfaceCardActive]}
                      onPress={() => setSelectedSurface(item.size)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.surfaceCardHeader, isSel && styles.surfaceCardHeaderActive]}>
                        <Thermometer size={20} color={isSel ? 'white' : '#0d9488'} />
                        <Text style={[styles.surfaceSize, isSel && styles.surfaceSizeActive]}>{item.size} m²</Text>
                      </View>
                      <Text style={styles.surfaceDesc}>{language === 'FR' ? item.desc : item.descEn}</Text>
                      <Text style={[styles.surfacePrice, isSel && styles.surfacePriceActive]}>
                        {surfacePrices[item.size]} € <Text style={styles.ttcText}>ttc</Text>
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.includedBanner}>
                <Text style={styles.includedText}>💡 {t.booking_base_included}</Text>
              </View>
            </View>
          )}

          {/* STEP 2: Extras & Real-Time Price Calculator */}
          {step === 2 && (
            <View style={styles.stepBody}>
              <Text style={styles.stepLabel}>{t.booking_extras_title}</Text>
              
              {/* Stepper for extra refrigeration lines */}
              <View style={styles.extraRow}>
                <View style={styles.extraInfo}>
                  <Text style={styles.extraTitle}>{t.booking_extra_liaison}</Text>
                  <Text style={styles.extraSubtitle}>+26 € ttc / mètre (au-delà des 3m inclus)</Text>
                </View>
                <View style={styles.meterAdjuster}>
                  <TouchableOpacity 
                    style={styles.adjustBtn} 
                    onPress={() => setExtraMeters(prev => Math.max(0, prev - 1))}
                  >
                    <Minus size={16} color="#0f172a" />
                  </TouchableOpacity>
                  <Text style={styles.meterVal}>{extraMeters} m</Text>
                  <TouchableOpacity 
                    style={styles.adjustBtn} 
                    onPress={() => setExtraMeters(prev => Math.min(15, prev + 1))}
                  >
                    <Plus size={16} color="#0f172a" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Electrical panel connection */}
              <TouchableOpacity 
                style={[styles.checkboxRow, raccordement && styles.checkboxRowActive]}
                onPress={() => setRaccordement(prev => !prev)}
                activeOpacity={0.8}
              >
                <View style={styles.checkboxIconWrapper}>
                  <Zap size={18} color="#0d9488" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.checkboxTitle}>{t.booking_extra_raccordement}</Text>
                  <Text style={styles.checkboxSubtitle}>Raccordement disjoncteur différentiel certifié RGE</Text>
                </View>
                <Text style={styles.checkboxPrice}>+125 €</Text>
              </TouchableOpacity>

              {/* Out-of-area travel fees */}
              <TouchableOpacity 
                style={[styles.checkboxRow, deplacement && styles.checkboxRowActive]}
                onPress={() => setDeplacement(prev => !prev)}
                activeOpacity={0.8}
              >
                <View style={styles.checkboxIconWrapper}>
                  <Truck size={18} color="#0d9488" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.checkboxTitle}>{t.booking_extra_deplacement}</Text>
                  <Text style={styles.checkboxSubtitle}>Déplacement hors zone d'intervention directe ClimAir</Text>
                </View>
                <Text style={styles.checkboxPrice}>+120 €</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 3: Client Details */}
          {step === 3 && (
            <View style={styles.stepBody}>
              <Text style={styles.stepLabel}>{language === 'FR' ? 'Vos Coordonnées' : 'Your Contact Details'}</Text>
              <Text style={styles.stepDesc}>
                {language === 'FR' ? 'Veuillez renseigner les informations pour la pose technique RGE.' : 'Please fill in details for the RGE technical setup.'}
              </Text>

              <View style={styles.formRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>{language === 'FR' ? 'Prénom *' : 'First Name *'}</Text>
                  <View style={styles.inputWrapper}>
                    <User size={16} color="#64748b" />
                    <TextInput 
                      style={styles.formInput} 
                      placeholder="Prénom" 
                      placeholderTextColor="#475569"
                      value={firstName}
                      onChangeText={setFirstName}
                    />
                  </View>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.formLabel}>{language === 'FR' ? 'Nom *' : 'Last Name *'}</Text>
                  <View style={styles.inputWrapper}>
                    <User size={16} color="#64748b" />
                    <TextInput 
                      style={styles.formInput} 
                      placeholder="Nom" 
                      placeholderTextColor="#475569"
                      value={lastName}
                      onChangeText={setLastName}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{language === 'FR' ? 'Téléphone *' : 'Phone Number *'}</Text>
                <View style={styles.inputWrapper}>
                  <Phone size={16} color="#64748b" />
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="+33 6 12 34 56 78" 
                    placeholderTextColor="#475569"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Email</Text>
                <View style={styles.inputWrapper}>
                  <Mail size={16} color="#64748b" />
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="exemple@email.fr" 
                    placeholderTextColor="#475569"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{language === 'FR' ? "Adresse d'installation *" : 'Installation Address *'}</Text>
                <View style={styles.inputWrapper}>
                  <MapPin size={16} color="#64748b" />
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="Numéro, rue, code postal, ville" 
                    placeholderTextColor="#475569"
                    value={address}
                    onChangeText={setAddress}
                  />
                </View>
              </View>
            </View>
          )}

          {/* STEP 4: Planning Scheduler */}
          {step === 4 && (
            <View style={styles.stepBody}>
              <Text style={styles.stepLabel}>{language === 'FR' ? 'Planifier la visite' : 'Schedule RGE visit'}</Text>
              <Text style={styles.stepDesc}>
                {language === 'FR' ? 'Sélectionnez la date pour le passage du technicien conseil.' : 'Select a date slot for our engineer inspection.'}
              </Text>

              {/* Dynamic dates carousel list */}
              <View style={styles.datesGrid}>
                {getFutureDates().map(d => {
                  const isSelected = selectedDate === d.isoDate;
                  return (
                    <TouchableOpacity
                      key={d.isoDate}
                      style={[styles.dateCard, isSelected && styles.dateCardActive]}
                      onPress={() => setSelectedDate(d.isoDate)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.dateDayName, isSelected && styles.dateTextActive]}>{d.dayName}</Text>
                      <Text style={[styles.dateDayNum, isSelected && styles.dateTextActive]}>{d.dayNum}</Text>
                      <Text style={[styles.dateMonth, isSelected && styles.dateTextActive]}>{d.monthName}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* AM/PM toggle cards */}
              <View style={styles.timeSlotsRow}>
                <TouchableOpacity
                  style={[styles.timeSlotBtn, selectedTimeSlot === 'AM' && styles.timeSlotBtnActive]}
                  onPress={() => setSelectedTimeSlot('AM')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.timeSlotTitle, selectedTimeSlot === 'AM' && styles.timeSlotTextActive]}>
                    {language === 'FR' ? 'Matinée' : 'Morning'}
                  </Text>
                  <Text style={styles.timeSlotRange}>08:00 - 12:00</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.timeSlotBtn, selectedTimeSlot === 'PM' && styles.timeSlotBtnActive]}
                  onPress={() => setSelectedTimeSlot('PM')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.timeSlotTitle, selectedTimeSlot === 'PM' && styles.timeSlotTextActive]}>
                    {language === 'FR' ? 'Après-midi' : 'Afternoon'}
                  </Text>
                  <Text style={styles.timeSlotRange}>14:00 - 18:00</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* STEP 5: Success Receipt Screen */}
          {step === 5 && (
            <View style={styles.receiptContainer}>
              <View style={styles.successIconWrapper}>
                <CheckCircle2 size={56} color="#10b981" />
              </View>
              
              <Text style={styles.successTitle}>{t.booking_success_title}</Text>
              <Text style={styles.successSub}>{t.booking_success_sub}</Text>
              
              <View style={styles.receiptCard}>
                <View style={styles.receiptHeaderRow}>
                  <Text style={styles.receiptBrand}>ClimAir RGE</Text>
                  <View style={styles.refBadge}>
                    <Text style={styles.refBadgeLabel}>{t.booking_ref_label}</Text>
                    <Text style={styles.refBadgeVal}>{bookingRef}</Text>
                  </View>
                </View>

                <View style={styles.receiptDivider} />

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'FR' ? 'Client' : 'Client'}</Text>
                  <Text style={styles.receiptValue}>{firstName} {lastName}</Text>
                </View>
                
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'FR' ? 'Surface' : 'Surface'}</Text>
                  <Text style={styles.receiptValue}>{selectedSurface} m²</Text>
                </View>

                {extraMeters > 0 && (
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Liaison (+{extraMeters}m)</Text>
                    <Text style={styles.receiptValue}>+{extraMeters * 26} €</Text>
                  </View>
                )}

                {raccordement && (
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Raccordement</Text>
                    <Text style={styles.receiptValue}>+125 €</Text>
                  </View>
                )}

                {deplacement && (
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Déplacement</Text>
                    <Text style={styles.receiptValue}>+120 €</Text>
                  </View>
                )}

                <View style={styles.receiptDivider} />

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptTotalLabel}>{t.booking_summary_total}</Text>
                  <Text style={styles.receiptTotalVal}>{getTotalPrice()} €</Text>
                </View>

                <View style={styles.receiptDivider} />

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
                  <Calendar size={18} color="#0ea5e9" />
                  <View>
                    <Text style={styles.receiptDateLabel}>{t.booking_tech_rdv}</Text>
                    <Text style={styles.receiptDateVal}>
                      {new Date(selectedDate).toLocaleDateString(language === 'FR' ? 'fr-FR' : 'en-US')} {selectedTimeSlot === 'AM' ? '(08h-12h)' : '(14h-18h)'}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.receiptWarningText}>💡 {t.booking_success_notice}</Text>

              <TouchableOpacity style={styles.receiptHomeBtn} onPress={onClose}>
                <Text style={styles.receiptHomeBtnText}>{t.booking_back_home}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Interactive Project Cost Estimator Card */}
          {step < 5 && (
            <View style={styles.estimatorCard}>
              <View style={styles.estimatorHeader}>
                <Calculator size={18} color="#0d9488" />
                <Text style={styles.estimatorTitle}>{t.booking_summary_title}</Text>
              </View>

              <View style={styles.estimatorRow}>
                <Text style={styles.estimatorLabel}>{t.booking_summary_base} ({selectedSurface} m²)</Text>
                <Text style={styles.estimatorVal}>{getBasePrice()} €</Text>
              </View>

              {getExtrasPrice() > 0 && (
                <View style={styles.estimatorRow}>
                  <Text style={styles.estimatorLabel}>{t.booking_summary_extras}</Text>
                  <Text style={styles.estimatorVal}>+{getExtrasPrice()} €</Text>
                </View>
              )}

              <View style={styles.estimatorDivider} />

              <View style={styles.estimatorTotalRow}>
                <Text style={styles.estimatorTotalLabel}>{t.booking_summary_total}</Text>
                <Text style={styles.estimatorTotalVal}>{getTotalPrice()} €</Text>
              </View>
              
              <Text style={styles.estimatorNotice}>{t.booking_summary_notice}</Text>
            </View>
          )}
          
          <View style={{ height: 40 }} />
        </ScrollView>

        {/* Footer controls: Back/Next */}
        {step < 5 && (
          <View style={styles.footer}>
            {step > 1 ? (
              <TouchableOpacity style={styles.prevBtn} onPress={handlePrevStep}>
                <ChevronLeft size={16} color="#0f172a" />
                <Text style={styles.prevBtnText}>{t.booking_button_prev}</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}

            <TouchableOpacity 
              style={styles.nextBtn} 
              onPress={handleNextStep}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Text style={styles.nextBtnText}>
                    {step === 4 ? t.booking_button_submit : t.booking_button_next}
                  </Text>
                  {step < 4 && <ChevronRight size={16} color="white" />}
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
    </SafeAreaView>
  );

  if (inline) {
    return content;
  }

  return (
    <View style={styles.modalOverlay}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#f8fafc',
    zIndex: 9999,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  headerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 6,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  stepCircleActive: {
    backgroundColor: '#0d9488',
    borderColor: '#0d9488',
  },
  stepCircleCompleted: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  stepNum: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
  },
  stepNumActive: {
    color: 'white',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#f1f5f9',
    marginHorizontal: -4,
  },
  stepLineCompleted: {
    backgroundColor: '#10b981',
  },
  scrollBody: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepBody: {
    marginTop: 24,
  },
  stepLabel: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  stepDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 24,
  },
  surfacesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  surfaceCard: {
    width: (width - 52) / 2,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    padding: 16,
    minHeight: 130,
    justifyContent: 'space-between',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
  },
  surfaceCardActive: {
    borderColor: '#0d9488',
    backgroundColor: 'rgba(13, 148, 136, 0.05)',
  },
  surfaceCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  surfaceCardHeaderActive: {
    color: 'white',
  },
  surfaceSize: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  surfaceSizeActive: {
    color: '#0d9488',
  },
  surfaceDesc: {
    fontSize: 11,
    color: '#64748b',
    marginVertical: 8,
  },
  surfacePrice: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  surfacePriceActive: {
    color: '#0f172a',
  },
  ttcText: {
    fontSize: 10,
    fontWeight: '400',
    color: '#64748b',
  },
  includedBanner: {
    backgroundColor: 'rgba(13, 148, 136, 0.06)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(13, 148, 136, 0.15)',
    marginTop: 8,
  },
  includedText: {
    color: '#0d9488',
    fontSize: 13,
    lineHeight: 18,
  },
  extraRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
  },
  extraInfo: {
    flex: 1,
    marginRight: 12,
  },
  extraTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  extraSubtitle: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
  },
  meterAdjuster: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 10,
    padding: 4,
  },
  adjustBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meterVal: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800',
    paddingHorizontal: 16,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
  },
  checkboxRowActive: {
    borderColor: '#0d9488',
    backgroundColor: 'rgba(13, 148, 136, 0.05)',
  },
  checkboxIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  checkboxSubtitle: {
    fontSize: 11,
    color: '#475569',
    marginTop: 4,
    lineHeight: 14,
  },
  checkboxPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0d9488',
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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  formInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    color: '#0f172a',
    fontSize: 14,
  },
  datesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 24,
  },
  dateCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
  },
  dateCardActive: {
    borderColor: '#0ea5e9',
    backgroundColor: 'rgba(14, 165, 233, 0.12)',
  },
  dateDayName: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  dateDayNum: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginVertical: 4,
  },
  dateMonth: {
    fontSize: 10,
    color: '#475569',
  },
  dateTextActive: {
    color: '#38bdf8',
  },
  timeSlotsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  timeSlotBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
  },
  timeSlotBtnActive: {
    borderColor: '#0ea5e9',
    backgroundColor: 'rgba(14, 165, 233, 0.12)',
  },
  timeSlotTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  timeSlotTextActive: {
    color: '#38bdf8',
  },
  timeSlotRange: {
    fontSize: 12,
    color: '#475569',
  },
  receiptContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  successIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
  },
  successSub: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 28,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  receiptHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptBrand: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
  },
  refBadge: {
    alignItems: 'flex-end',
  },
  refBadgeLabel: {
    fontSize: 8,
    color: '#64748b',
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  refBadgeVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#10b981',
  },
  receiptDivider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginVertical: 14,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  receiptLabel: {
    fontSize: 13,
    color: '#475569',
  },
  receiptValue: {
    fontSize: 13,
    color: '#0f172a',
    fontWeight: '600',
  },
  receiptTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  receiptTotalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#10b981',
  },
  receiptDateLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '700',
  },
  receiptDateVal: {
    fontSize: 13,
    color: '#38bdf8',
    fontWeight: '700',
  },
  receiptWarningText: {
    color: '#d97706',
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    marginHorizontal: 12,
    marginVertical: 20,
  },
  receiptHomeBtn: {
    backgroundColor: '#0d9488',
    borderRadius: 12,
    width: '100%',
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  receiptHomeBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  estimatorCard: {
    marginTop: 28,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  estimatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
    paddingBottom: 8,
  },
  estimatorTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0d9488',
    textTransform: 'uppercase',
  },
  estimatorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  estimatorLabel: {
    fontSize: 12,
    color: '#475569',
  },
  estimatorVal: {
    fontSize: 12,
    color: '#0f172a',
    fontWeight: '600',
  },
  estimatorDivider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.04)',
    marginVertical: 10,
  },
  estimatorTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  estimatorTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  estimatorTotalVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0d9488',
  },
  estimatorNotice: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 10,
    lineHeight: 14,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  prevBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  prevBtnText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '600',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0d9488',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginLeft: 'auto',
  },
  nextBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  referralAlertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(13, 148, 136, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(13, 148, 136, 0.25)',
    borderRadius: 12,
    padding: 12,
    marginTop: 20,
    marginBottom: -4,
  },
  referralAlertText: {
    color: '#0d9488',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
});
