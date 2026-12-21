import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const SiteContext = createContext(null);

export const SiteProvider = ({ children }) => {
  const [company, setCompany] = useState(null);
  const [content, setContent] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSiteData = async () => {
    try {
      const [compRes, contRes, catRes] = await Promise.all([
        api.get('/company'),
        api.get('/content'),
        api.get('/categories'),
      ]);
      setCompany(compRes.data.data);
      setContent(contRes.data.data);
      setCategories(catRes.data.data || []);
    } catch (err) {
      console.error('Failed to load site configuration:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSiteData();
  }, []);

  return (
    <SiteContext.Provider
      value={{ company, content, categories, loading, refreshSite: fetchSiteData }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
};
