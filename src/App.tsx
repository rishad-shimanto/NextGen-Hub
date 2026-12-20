/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { onIdTokenChanged, signOut, type User } from 'firebase/auth';
import { AdminPanel } from './components/admin/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CourseShowcase } from './components/nextgen/CourseShowcase';
import { HubHero } from './components/nextgen/HubHero';
import { AccountModal, EnrollModal, WishlistDrawer } from './components/nextgen/HubModals';
import { HubNavbar } from './components/nextgen/HubNavbar';
import { HubSections } from './components/nextgen/HubSections';
import { LanguageProvider } from './context/LanguageContext';
import {
  DEFAULT_CURRICULUM,
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_SITE_MAIN,
  DEFAULT_SOCIAL_PROOF,
} from './data/defaultContent';
import type { CourseItem } from './i18n/translations';
import {
  auth,
  testConnection,
  verifyAdminSessionWithBackend,
} from './lib/firebase';
import { fetchPublicSiteBundle, syncUserProfile } from './services/firestoreService';
import type {
  PaymentGateway,
  PaymentSetting,
  SiteCurriculum,
  SiteMainContent,
  SiteSocialProof,
  UserRole,
} from './types';

const WISHLIST_STORAGE_KEY = 'nextgen_wishlist';

function loadInitialWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function HubApp() {
  const [view, setView] = useState<'hub' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'hub',
  );

  // Wishlist state persisted in localStorage
  const [wishlistIds, setWishlistIds] = useState<string[]>(loadInitialWishlist);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);

  // Admin CMS / Firebase state (preserved for backend management)
  const [siteMain, setSiteMain] = useState<SiteMainContent>(DEFAULT_SITE_MAIN);
  const [curriculum, setCurriculum] = useState<SiteCurriculum>(DEFAULT_CURRICULUM);
  const [socialProof, setSocialProof] = useState<SiteSocialProof>(DEFAULT_SOCIAL_PROOF);
  const [, setEnabledGateways] = useState<PaymentGateway[]>([]);
  const [enabledPaymentSettings, setEnabledPaymentSettings] = useState<PaymentSetting[]>(
    DEFAULT_PAYMENT_SETTINGS.filter((m) => m.enabled),
  );

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('student');
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    testConnection();
    fetchPublicSiteBundle().then((bundle) => {
      setSiteMain(bundle.main);
      setCurriculum(bundle.curriculum);
      setSocialProof(bundle.socialProof);
      setEnabledGateways(bundle.enabledGateways);
      setEnabledPaymentSettings(bundle.enabledPaymentSettings);
    });
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onIdTokenChanged(auth, async (currentUser) => {
      if (!active) return;
      if (!currentUser) {
        setUser(null);
        setUserRole('student');
        setAuthReady(true);
        return;
      }

      setUser(currentUser);
      setSessionExpiredNotice(false);

      const [roleResult, backendCheck] = await Promise.all([
        syncUserProfile(currentUser).catch((): UserRole => 'student'),
        verifyAdminSessionWithBackend(false),
      ]);

      if (!active) return;

      if (backendCheck.status === 'token_expired') {
        setSessionExpiredNotice(true);
        setUserRole('student');
        setAuthReady(true);
        await signOut(auth).catch(() => {});
        return;
      }

      if (backendCheck.status === 'verified_admin') {
        setUserRole('admin');
      } else if (backendCheck.status === 'email_not_verified') {
        setUserRole('student');
      } else {
        setUserRole(roleResult);
      }
      setAuthReady(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setView('admin');
      } else if (window.location.hash === '' || window.location.hash === '#top') {
        setView('hub');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const toggleWishlist = useCallback((courseId: string) => {
    setWishlistIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId],
    );
  }, []);

  const handleEnroll = useCallback((course: CourseItem | null) => {
    setSelectedCourse(course);
    setEnrollOpen(true);
  }, []);

  const openAdmin = useCallback(() => {
    window.location.hash = 'admin';
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const backToHub = useCallback(() => {
    window.location.hash = '';
    setView('hub');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToPrograms = useCallback(() => {
    const el = document.getElementById('programs');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSiteContentUpdated = useCallback(
    (bundle: {
      main?: SiteMainContent;
      curriculum?: SiteCurriculum;
      socialProof?: SiteSocialProof;
    }) => {
      if (bundle.main) setSiteMain(bundle.main);
      if (bundle.curriculum) setCurriculum(bundle.curriculum);
      if (bundle.socialProof) setSocialProof(bundle.socialProof);
    },
    [],
  );

  if (view === 'admin') {
    return (
      <AdminPanel
        user={user}
        authReady={authReady}
        userRole={userRole}
        siteMain={siteMain}
        curriculum={curriculum}
        socialProof={socialProof}
        onSiteContentUpdated={handleSiteContentUpdated}
        onGatewaysUpdated={setEnabledGateways}
        onPaymentSettingsUpdated={setEnabledPaymentSettings}
        sessionExpiredNotice={sessionExpiredNotice}
        onClearSessionExpired={() => setSessionExpiredNotice(false)}
        onBackToSite={backToHub}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1924] text-slate-100">
      <HubNavbar
        wishlistCount={wishlistIds.length}
        isSignedIn={Boolean(user)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <main>
        <HubHero
          onExplorePrograms={scrollToPrograms}
          onBookCounseling={() => handleEnroll(null)}
        />

        <CourseShowcase
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onEnroll={handleEnroll}
        />

        <HubSections siteMain={siteMain} onOpenAdmin={openAdmin} />
      </main>

      <WishlistDrawer
        open={wishlistOpen}
        wishlistIds={wishlistIds}
        onClose={() => setWishlistOpen(false)}
        onRemove={toggleWishlist}
        onEnroll={handleEnroll}
      />

      <EnrollModal
        open={enrollOpen}
        course={selectedCourse}
        paymentSettings={enabledPaymentSettings}
        onClose={() => setEnrollOpen(false)}
      />

      <AccountModal
        open={accountOpen}
        user={user}
        userRole={userRole}
        wishlistCount={wishlistIds.length}
        onClose={() => setAccountOpen(false)}
        onOpenAdmin={openAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <HubApp />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
