import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MainContent from './MainContent';

const Dashboard = () => {
  const [activeSection, setActiveSection] = useState<string>('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const handleResetToHome = () => {
    setActiveSection('');
  };

  const handleProfileAction = (action: string) => {
    setActiveSection(action);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-background"
    >
      <Navbar 
        onResetToHome={handleResetToHome}
        onMobileMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onProfileAction={handleProfileAction}
      />
      <div className="flex h-[calc(100vh-64px)] md:h-[calc(100vh-80px)]">
        {/* Unified Sidebar - Always visible, collapsible on all screens */}
        <Sidebar 
          activeSection={activeSection} 
          onSectionChange={setActiveSection}
          collapsed={sidebarCollapsed}
          onToggleCollapsed={setSidebarCollapsed}
        />
        
        <MainContent activeSection={activeSection} />
      </div>
    </motion.div>
  );
};

export default Dashboard;