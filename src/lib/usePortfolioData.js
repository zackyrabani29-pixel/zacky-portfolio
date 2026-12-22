import { useEffect, useState } from 'react';
import { DEFAULT_PROJECTS } from '../data/content.js';

/**
 * Loads approved static defaults immediately and hydrates live projects/content
 * from backend API when running on Vercel with Supabase configured.
 */
export function usePortfolioData() {
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [contentMap, setContentMap] = useState({});
  const [source, setSource] = useState('static');

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [projRes, contentRes] = await Promise.all([
          fetch('/api/projects', { headers: { Accept: 'application/json' } }),
          fetch('/api/content', { headers: { Accept: 'application/json' } }),
        ]);

        if (active && projRes.ok) {
          const data = await projRes.json();
          if (Array.isArray(data?.projects) && data.projects.length > 0) {
            setProjects(data.projects);
            setSource('database');
          }
        }

        if (active && contentRes.ok) {
          const data = await contentRes.json();
          if (data?.content && typeof data.content === 'object') {
            setContentMap(data.content);
          }
        }
      } catch {
        // Offline / static Vite preview mode: seamlessly keep approved defaults
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  return { projects, setProjects, contentMap, source };
}
