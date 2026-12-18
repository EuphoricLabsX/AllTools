import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { CommandPalette } from './components/CommandPalette';
import { HomePage } from './pages/HomePage';
import { AllToolsPage } from './pages/AllToolsPage';
import { PopularToolsPage } from './pages/PopularToolsPage';
import { RecentlyUsedPage } from './pages/RecentlyUsedPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { CategoryPage } from './pages/CategoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { LegalPage } from './pages/LegalPage';
import { ToolRenderer } from './tools/ToolRenderer';

const AppRouter: React.FC = () => {
  const { route } = useApp();

  const renderPage = () => {
    switch (route.type) {
      case 'home':
        return <HomePage />;
      case 'all-tools':
        return <AllToolsPage />;
      case 'popular':
        return <PopularToolsPage />;
      case 'recent':
        return <RecentlyUsedPage />;
      case 'favorites':
        return <FavoritesPage />;
      case 'category':
        return <CategoryPage categoryId={route.categoryId} />;
      case 'tool':
        return <ToolRenderer toolId={route.toolId} />;
      case 'settings':
        return <SettingsPage />;
      case 'legal':
        return <LegalPage section={route.section} />;
    }
  };

  return (
    <Layout>
      {renderPage()}
      <CommandPalette />
    </Layout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
