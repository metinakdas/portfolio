import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { Navbar } from '@/features/navigation/Navbar';
import { ScrollProvider, useScroll } from '@/providers/ScrollProvider';

import { AboutSection } from './sections/AboutSection';
import { ContactSection } from './sections/ContactSection';
import { EducationSection } from './sections/EducationSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { Footer } from './sections/Footer';
import { HeroSection } from './sections/HeroSection';
import { SkillsSection } from './sections/SkillsSection';

function HomeContent() {
  const { scrollViewRef, handleScroll } = useScroll();

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <Navbar />
      <ScrollView
        ref={scrollViewRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <SkillsSection />
        <EducationSection />
        <ContactSection />
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

export function HomeScreen() {
  return (
    <ScrollProvider>
      <HomeContent />
    </ScrollProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    overflow: 'hidden',
  },
});
