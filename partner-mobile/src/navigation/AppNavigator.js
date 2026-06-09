import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Home, Users, ClipboardCheck, User, Calendar } from 'lucide-react-native';
import HomeScreen from '../screens/HomeScreen';
import ParrainerScreen from '../screens/ParrainerScreen';
import SavScreen from '../screens/SavScreen';
import ProfilScreen from '../screens/ProfilScreen';
import BookingWizard from '../screens/BookingWizard';
import { translations } from '../../shared/translations';

export default function AppNavigator({ partner, onLogout, onUpdatePartner, language, setLanguage, referredByPartner, initialTab }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'Accueil');
  const t = translations[language];

  // Keep active tab in sync if initialTab changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'Accueil':
        return (
          <HomeScreen 
            partner={partner} 
            onNavigate={setActiveTab} 
            language={language}
            setLanguage={setLanguage}
            onLogout={onLogout}
          />
        );
      case 'Parrainer':
        return (
          <ParrainerScreen 
            partner={partner} 
            language={language}
          />
        );
      case 'Réserver':
        return (
          <BookingWizard 
            visible={true}
            onClose={() => setActiveTab('Accueil')}
            language={language}
            referredByPartner={referredByPartner}
            inline={true}
          />
        );
      case 'SAV':
        return (
          <SavScreen 
            partner={partner} 
            language={language}
          />
        );
      case 'Profil':
        return (
          <ProfilScreen 
            partner={partner} 
            onLogout={onLogout} 
            onUpdatePartner={onUpdatePartner} 
            language={language}
          />
        );
      default:
        return (
          <HomeScreen 
            partner={partner} 
            onNavigate={setActiveTab} 
            language={language}
            setLanguage={setLanguage}
          />
        );
    }
  };

  const tabs = [
    { name: 'Accueil', label: t.tab_home, icon: Home },
    { name: 'Parrainer', label: t.tab_refer, icon: Users },
    { name: 'Réserver', label: t.tab_book || 'Réserver', icon: Calendar },
    { name: 'SAV', label: t.tab_sav, icon: ClipboardCheck },
    { name: 'Profil', label: t.tab_profile, icon: User }
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Screen Area */}
      <View style={styles.screenContainer}>
        {renderActiveScreen()}
      </View>

      {/* Floating Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.name;
          const Icon = tab.icon;
          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.name)}
              activeOpacity={0.7}
            >
              <Icon 
                size={22} 
                color={isActive ? '#0d9488' : '#94a3b8'} 
                strokeWidth={isActive ? 2.5 : 2}
              />
              <Text style={[styles.tabLabel, { color: isActive ? '#0d9488' : '#94a3b8', fontWeight: isActive ? '700' : '500' }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  screenContainer: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    height: 72,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 8,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    flex: 1,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 5,
  },
});
