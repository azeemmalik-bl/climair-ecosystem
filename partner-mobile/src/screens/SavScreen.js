import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { 
  HelpCircle, 
  Camera, 
  Video, 
  Paperclip, 
  Check, 
  AlertCircle,
  FileText,
  Clock
} from 'lucide-react-native';
import { dataService } from '../../shared/supabaseClient';
import { translations } from '../../shared/translations';

const { width } = Dimensions.get('window');

export default function SavScreen({ partner, language }) {
  const t = translations[language] || translations.FR;
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('technique');
  const [description, setDescription] = useState('');
  
  // Media upload simulation state
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    loadTickets();
    window.addEventListener('mock-db-update', loadTickets);
    return () => window.removeEventListener('mock-db-update', loadTickets);
  }, []);

  const loadTickets = async () => {
    if (partner) {
      try {
        const ticketList = await dataService.getTicketsForPartner(partner.id);
        setTickets(ticketList);
      } catch (err) {
        console.error('Error loading partner SAV tickets', err);
      }
    }
  };

  const handleSimulateUpload = () => {
    setUploading(true);
    setUploadProgress(10);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          setUploadedUrl('https://assets.mixkit.co/videos/preview/mixkit-air-conditioner-in-an-office-space-41712-large.mp4');
          return 100;
        }
        return prev + 30;
      });
    }, 400);
  };

  const handleAddTicket = async () => {
    if (!subject || !description) {
      alert(t.sav_required_err);
      return;
    }

    setIsSubmitting(true);
    
    try {
      await dataService.addTicket({
        partner_id: partner.id,
        subject,
        category,
        description,
        media_url: uploadedUrl
      });

      setIsSubmitting(false);
      setSubject('');
      setCategory('technique');
      setDescription('');
      setUploadedUrl('');
      setUploadProgress(0);

      alert(t.sav_success);
      loadTickets();
    } catch (err) {
      setIsSubmitting(false);
      console.error('Error opening support ticket', err);
      alert(language === 'FR' ? 'Erreur lors de la création du ticket support.' : 'Error during support ticket creation.');
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'resolved') {
      return (
        <View style={[styles.statusBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
          <Text style={[styles.statusBadgeText, { color: '#10b981' }]}>{t.ticket_status_resolved}</Text>
        </View>
      );
    }
    return (
      <View style={[styles.statusBadge, { backgroundColor: 'rgba(217, 119, 6, 0.15)' }]}>
        <Text style={[styles.statusBadgeText, { color: '#f59e0b' }]}>{t.ticket_status_open}</Text>
      </View>
    );
  };

  if (!partner) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', paddingTop: 80 }]}>
        <HelpCircle size={48} color="#0d9488" style={{ marginBottom: 20 }} />
        <Text style={[styles.screenHeader, { textAlign: 'center' }]}>{t.sav_title}</Text>
        <Text style={{ color: '#94a3b8', textAlign: 'center', marginTop: 10, paddingHorizontal: 20 }}>
          {language === 'FR' 
            ? 'Vous devez être connecté en tant que partenaire pour ouvrir un ticket SAV support.' 
            : 'You must be logged in as a partner to open a support ticket.'}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenHeader}>{t.sav_title}</Text>
      <Text style={styles.screenSub}>{t.sav_desc}</Text>

      {/* Ticket creation Card */}
      <View style={styles.ticketCard}>
        <View style={styles.ticketHeader}>
          <HelpCircle size={20} color="#0d9488" />
          <Text style={styles.ticketHeaderTitle}>{t.sav_new_ticket}</Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>{t.sav_subject}</Text>
          <TextInput 
            style={styles.formInput} 
            placeholder={language === 'FR' ? 'Saisissez le sujet (ex: Bruit suspect split...)' : 'Enter the subject (e.g., Strange split noise...)'} 
            placeholderTextColor="#64748b"
            value={subject}
            onChangeText={setSubject}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>{t.sav_cat_label}</Text>
          <View style={styles.categoriesRow}>
            {[
              { key: 'technique', label: t.sav_cat_tech },
              { key: 'facturation', label: t.sav_cat_billing },
              { key: 'autre', label: t.sav_cat_other }
            ].map(cat => (
              <TouchableOpacity
                key={cat.key}
                style={[styles.categoryBtn, category === cat.key && styles.categoryBtnActive]}
                onPress={() => setCategory(cat.key)}
              >
                <Text style={[styles.categoryBtnText, category === cat.key && styles.categoryBtnTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>{t.sav_desc_label}</Text>
          <TextInput 
            style={[styles.formInput, { height: 100, textAlignVertical: 'top' }]} 
            placeholder={t.sav_desc_placeholder} 
            placeholderTextColor="#64748b"
            multiline={true}
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Media video diagnostic uploader widget */}
        <Text style={styles.formLabel}>{t.sav_attachment}</Text>
        <View style={styles.uploaderBox}>
          {uploading ? (
            <View style={styles.uploadProgressWrapper}>
              <ActivityIndicator size="small" color="#0d9488" />
              <Text style={styles.uploadText}>{t.sav_uploading.replace('...', '')} ({uploadProgress}%)...</Text>
            </View>
          ) : uploadedUrl ? (
            <View style={styles.uploadedWrapper}>
              <Check size={18} color="#10b981" />
              <Text style={styles.uploadedText}>{t.sav_uploaded} (mixkit-aircon.mp4)</Text>
              <TouchableOpacity onPress={() => setUploadedUrl('')} style={{ marginLeft: 'auto' }}>
                <Text style={{ color: '#ef4444', fontSize: 13, fontWeight: '600' }}>{language === 'FR' ? 'Supprimer' : 'Delete'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.uploadBtn} onPress={handleSimulateUpload}>
              <Video size={18} color="#0d9488" />
              <Text style={styles.uploadBtnText}>{t.sav_upload_action}</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity 
          style={styles.submitBtn} 
          onPress={handleAddTicket}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <Check size={18} color="white" />
              <Text style={styles.submitBtnText}>{t.sav_submit}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Ticket History section */}
      <View style={[styles.section, { marginBottom: 60 }]}>
        <Text style={styles.sectionTitle}>{t.ticket_history} ({tickets.length})</Text>
        {tickets.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t.ticket_empty}</Text>
          </View>
        ) : (
          <View style={styles.ticketsList}>
            {tickets.map(item => (
              <View key={item.id} style={styles.ticketHistoryCard}>
                <View style={styles.ticketHistoryHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ticketHistorySubject}>{item.subject}</Text>
                    <Text style={styles.ticketHistoryCat}>
                      {item.category === 'technique' ? t.ticket_cat_tech : item.category === 'facturation' ? t.ticket_cat_billing : t.ticket_cat_other}
                    </Text>
                  </View>
                  {getStatusBadge(item.status)}
                </View>
                <Text style={styles.ticketHistoryDesc}>{item.description}</Text>
                
                {item.media_url ? (
                  <View style={styles.mediaIndicator}>
                    <Video size={14} color="#0d9488" />
                    <Text style={styles.mediaIndicatorText}>{t.ticket_media_linked}</Text>
                  </View>
                ) : null}

                <View style={styles.ticketHistoryFooter}>
                  <Clock size={12} color="#64748b" />
                  <Text style={styles.ticketHistoryDate}>
                    {t.ticket_created} {new Date(item.created_at).toLocaleDateString(language === 'FR' ? 'fr-FR' : 'en-US')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Bottom spacing */}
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
  ticketCard: {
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
  ticketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  ticketHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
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
  categoriesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryBtn: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  categoryBtnActive: {
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    borderColor: '#0d9488',
  },
  categoryBtnText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryBtnTextActive: {
    color: '#0d9488',
  },
  uploaderBox: {
    marginBottom: 24,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(13, 148, 136, 0.3)',
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 14,
    backgroundColor: 'rgba(13, 148, 136, 0.04)',
  },
  uploadBtnText: {
    color: '#0d9488',
    fontSize: 13,
    fontWeight: '600',
  },
  uploadProgressWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  uploadText: {
    color: '#475569',
    fontSize: 12,
  },
  uploadedWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#10b981',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  uploadedText: {
    color: '#059669',
    fontSize: 13,
    fontWeight: '600',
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
  ticketsList: {
    flexDirection: 'column',
    gap: 12,
  },
  ticketHistoryCard: {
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
  ticketHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.04)',
    paddingBottom: 10,
  },
  ticketHistorySubject: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  ticketHistoryCat: {
    fontSize: 11,
    color: '#475569',
    marginTop: 4,
    fontWeight: '600',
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
  ticketHistoryDesc: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
    marginBottom: 12,
  },
  mediaIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(13, 148, 136, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(13, 148, 136, 0.15)',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  mediaIndicatorText: {
    color: '#0d9488',
    fontSize: 12,
    fontWeight: '500',
  },
  ticketHistoryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ticketHistoryDate: {
    fontSize: 11,
    color: '#64748b',
  },
});
