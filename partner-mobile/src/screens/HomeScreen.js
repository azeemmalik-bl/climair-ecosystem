import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Clipboard,
  Dimensions,
  Share
} from 'react-native';
import { 
  Bell, 
  LogOut, 
  Share2, 
  Copy, 
  Check, 
  Compass, 
  Wind, 
  Home as HomeIcon, 
  Building, 
  Warehouse,
  TrendingDown, 
  Leaf, 
  Users, 
  Star,
  MessageSquare
} from 'lucide-react-native';
import { translations } from '../../shared/translations';

const { width } = Dimensions.get('window');

export default function HomeScreen({ partner, onNavigate, language, setLanguage, onLogout }) {
  const [copied, setCopied] = useState(false);
  const referralLink = `https://clim-air-groupe-2f24bb6a.base44.app/parrainer?ref=${partner?.referral_code || 'LUCAS50'}`;
  const t = translations[language];

  const copyToClipboard = () => {
    Clipboard.setString(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async (platform) => {
    try {
      await Share.share({
        message: `${t.share_message} ${referralLink}`,
      });
    } catch (error) {
      console.log(error.message);
    }
  };

  const rewardExamples = [
    {
      title: t.remun_petite,
      desc: t.remun_petite_desc,
      amount: t.remun_petite_amt,
      icon: Wind,
      color: '#0284c7',
      iconBg: 'rgba(2, 132, 199, 0.15)',
    },
    {
      title: t.remun_std,
      desc: t.remun_std_desc,
      amount: t.remun_std_amt,
      icon: HomeIcon,
      color: '#ea580c',
      iconBg: 'rgba(234, 88, 12, 0.15)',
    },
    {
      title: t.remun_complete,
      desc: t.remun_complete_desc,
      amount: t.remun_complete_amt,
      icon: Building,
      color: '#16a34a',
      iconBg: 'rgba(22, 163, 74, 0.15)',
    },
    {
      title: t.remun_pro,
      desc: t.remun_pro_desc,
      amount: t.remun_pro_amt,
      icon: Warehouse,
      color: '#9333ea',
      iconBg: 'rgba(147, 51, 234, 0.15)',
    }
  ];

  const steps = [
    { num: '1', title: t.step1_title, desc: t.step1_desc },
    { num: '2', title: t.step2_title, desc: t.step2_desc },
    { num: '3', title: t.step3_title, desc: t.step3_desc },
    { num: '4', title: t.step4_title, desc: t.step4_desc }
  ];

  const benefits = [
    {
      title: t.why_econ,
      desc: t.why_econ_desc,
      icon: TrendingDown
    },
    {
      title: t.why_eco,
      desc: t.why_eco_desc,
      icon: Leaf
    },
    {
      title: t.why_human,
      desc: t.why_human_desc,
      icon: Users
    }
  ];

  const testimonials = [
    {
      name: t.review1_author,
      text: t.review1_text
    },
    {
      name: t.review2_author,
      text: t.review2_text
    }
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* High-Fidelity Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <View style={[styles.logoFan, { backgroundColor: '#ef4444' }]} />
            <View style={[styles.logoFan, { backgroundColor: '#eab308' }]} />
            <View style={[styles.logoFan, { backgroundColor: '#0d9488' }]} />
          </View>
          <Text style={styles.logoText}>ClimAir <Text style={{ fontWeight: '400', fontSize: 13, color: '#94a3b8' }}>{language === 'FR' ? 'GROUPE' : 'GROUP'}</Text></Text>
        </View>

        {/* Flag Selector Header */}
        <View style={styles.headerBtns}>
          <View style={styles.langContainer}>
            <TouchableOpacity 
              style={[styles.langBtn, language === 'FR' && styles.langBtnActive]} 
              onPress={() => setLanguage('FR')}
            >
              <Text style={styles.langBtnText}>🇫🇷</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.langBtn, language === 'EN' && styles.langBtnActive]} 
              onPress={() => setLanguage('EN')}
            >
              <Text style={styles.langBtnText}>🇬🇧</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.headerIconBtn}>
            <Bell size={18} color="#0f172a" />
            <View style={styles.bellBadge} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.decoBtn} onPress={onLogout}>
            <Text style={styles.decoBtnText}>{t.deco}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Orange Banner */}
      <View style={styles.heroCard}>
        <Text style={styles.heroSub}>{t.hero_sub}</Text>
        <Text style={styles.heroTitle}>{t.hero_title}</Text>
        <Text style={styles.heroText}>{t.hero_desc}</Text>
        
        <View style={styles.heroTooltip}>
          <Text style={styles.heroTooltipText}>{t.hero_tooltip}</Text>
        </View>
      </View>

      {/* Comment ça marche */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.how_title}</Text>
        <View style={styles.stepsContainer}>
          {steps.map((s) => (
            <View key={s.num} style={styles.stepCard}>
              <View style={styles.stepNumCircle}>
                <Text style={styles.stepNumText}>{s.num}</Text>
              </View>
              <Text style={styles.stepCardTitle}>{s.title}</Text>
              <Text style={styles.stepCardDesc}>{s.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Exemples de rémunération */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.remun_title}</Text>
        <View style={styles.rewardContainer}>
          {rewardExamples.map((item, idx) => {
            const Icon = item.icon;
            return (
              <View key={idx} style={styles.rewardCard}>
                <View style={[styles.rewardIconContainer, { backgroundColor: item.iconBg }]}>
                  <Icon size={24} color={item.color} />
                </View>
                <View style={styles.rewardDetails}>
                  <Text style={styles.rewardTitle}>{item.title}</Text>
                  <Text style={styles.rewardDesc}>{item.desc}</Text>
                </View>
                <View style={styles.rewardBadge}>
                  <Text style={[styles.rewardBadgeText, { color: item.color }]}>{item.amount}</Text>
                  <Text style={styles.rewardBadgeSub}>{t.remun_badge_sub}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Small terms Banner matching screenshots */}
        <View style={styles.termsBanner}>
          <Text style={styles.termsBannerText}>{t.remun_tooltip}</Text>
        </View>
      </View>

      {/* Pourquoi choisir ClimAir */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.why_title}</Text>
        <View style={styles.benefitsContainer}>
          {benefits.map((b, idx) => {
            const Icon = b.icon;
            return (
              <View key={idx} style={styles.benefitCard}>
                <View style={styles.benefitIconCircle}>
                  <Icon size={20} color="#0d9488" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.benefitTitle}>{b.title}</Text>
                  <Text style={styles.benefitDesc}>{b.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Testimonials */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.review_title}</Text>
        <ScrollView 
          horizontal 
          pagingEnabled 
          showsHorizontalScrollIndicator={false}
          style={styles.testimonialWrapper}
        >
          {testimonials.map((t, idx) => (
            <View key={idx} style={styles.testimonialCard}>
              <View style={styles.starRow}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={16} color="#eab308" fill="#eab308" />
                ))}
              </View>
              <Text style={styles.testimonialText}>"{t.text}"</Text>
              <Text style={styles.testimonialAuthor}>— {t.name}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Share Box (Blue container) */}
      <View style={styles.shareBox}>
        <View style={styles.shareHeaderRow}>
          <Share2 size={24} color="white" />
          <Text style={styles.shareTitle}>{t.share_title}</Text>
        </View>
        <Text style={styles.shareDesc}>{t.share_desc}</Text>

        <Text style={styles.shareLabel}>{t.share_label}</Text>
        <View style={styles.copyContainer}>
          <TextInput 
            style={styles.copyInput} 
            value={referralLink} 
            editable={false} 
          />
          <TouchableOpacity 
            style={[styles.copyBtn, { backgroundColor: copied ? '#10b981' : 'white' }]} 
            onPress={copyToClipboard}
          >
            {copied ? (
              <Check size={16} color="white" />
            ) : (
              <>
                <Copy size={16} color="#0f172a" />
                <Text style={styles.copyBtnText}>{t.share_copy}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Shortcuts */}
        <View style={styles.shortcutsRow}>
          <TouchableOpacity 
            style={[styles.shortcutBtn, { backgroundColor: '#22c55e' }]} 
            onPress={() => handleShare('whatsapp')}
          >
            <MessageSquare size={16} color="white" />
            <Text style={styles.shortcutBtnText}>{t.share_whatsapp}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.shortcutBtn, { backgroundColor: '#3b82f6' }]} 
            onPress={() => handleShare('sms')}
          >
            <Share2 size={16} color="white" />
            <Text style={styles.shortcutBtnText}>{t.share_sms}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.shareAllBtn} onPress={() => handleShare('all')}>
          <Share2 size={16} color="white" />
          <Text style={styles.shareAllBtnText}>{t.share_more}</Text>
        </TouchableOpacity>
      </View>
      
      {/* Padding under scrollbar */}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.06)',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    flexDirection: 'row',
    overflow: 'hidden',
    flexWrap: 'wrap',
    transform: [{ rotate: '45deg' }],
  },
  logoFan: {
    width: 12,
    height: 12,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  langContainer: {
    flexDirection: 'row',
    gap: 4,
    marginRight: 4,
  },
  langBtn: {
    padding: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  langBtnActive: {
    borderColor: '#0d9488',
    backgroundColor: 'rgba(13, 148, 136, 0.12)',
  },
  langBtnText: {
    fontSize: 14,
  },
  headerIconBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ef4444',
  },
  decoBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  decoBtnText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '600',
  },
  heroCard: {
    marginTop: 24,
    backgroundColor: '#ea580c',
    borderRadius: 24,
    padding: 28,
    position: 'relative',
    overflow: 'hidden',
  },
  heroSub: {
    color: '#ffedd5',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 38,
    fontWeight: '900',
    color: '#ffffff',
    lineHeight: 42,
  },
  heroText: {
    fontSize: 16,
    color: '#ffedd5',
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 20,
  },
  heroTooltip: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 14,
    padding: 14,
  },
  heroTooltipText: {
    color: 'white',
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    marginTop: 36,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 20,
    fontFamily: 'Outfit',
  },
  stepsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  stepCard: {
    width: (width - 56) / 2,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    padding: 20,
    minHeight: 180,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  stepNumCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  stepNumText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
  },
  stepCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  stepCardDesc: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
  },
  rewardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    paddingVertical: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  rewardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.04)',
  },
  rewardIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardDetails: {
    flex: 1,
    marginLeft: 16,
  },
  rewardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  rewardDesc: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  rewardBadge: {
    alignItems: 'flex-end',
  },
  rewardBadgeText: {
    fontSize: 18,
    fontWeight: '800',
  },
  rewardBadgeSub: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748b',
    marginTop: 2,
  },
  termsBanner: {
    backgroundColor: 'rgba(13, 148, 136, 0.08)',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    alignItems: 'center',
  },
  termsBannerText: {
    color: '#0d9488',
    fontSize: 13,
    fontWeight: '600',
  },
  benefitsContainer: {
    flexDirection: 'column',
    gap: 12,
  },
  benefitCard: {
    flexDirection: 'row',
    gap: 16,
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
  benefitIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  benefitDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  testimonialWrapper: {
    width: '100%',
  },
  testimonialCard: {
    width: width - 40,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    borderRadius: 16,
    padding: 24,
    marginRight: 20,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  starRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 12,
  },
  testimonialText: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  testimonialAuthor: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '700',
  },
  shareBox: {
    marginTop: 40,
    backgroundColor: '#2563eb',
    borderRadius: 24,
    padding: 28,
  },
  shareHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  shareTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: 'white',
  },
  shareDesc: {
    fontSize: 13,
    color: '#bfdbfe',
    lineHeight: 18,
    marginBottom: 24,
  },
  shareLabel: {
    color: '#93c5fd',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  copyContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 6,
    alignItems: 'center',
    marginBottom: 20,
  },
  copyInput: {
    flex: 1,
    color: 'white',
    fontSize: 12,
    paddingHorizontal: 12,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  copyBtnText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  shortcutsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  shortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
  },
  shortcutBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  shareAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 10,
    paddingVertical: 12,
  },
  shareAllBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});
