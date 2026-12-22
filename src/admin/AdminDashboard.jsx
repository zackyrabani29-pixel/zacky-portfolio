import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  LogOut,
  Mail,
  FolderKanban,
  FileText,
  Trash2,
  Plus,
  Save,
  AlertTriangle,
  CheckCircle2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

const EMPTY_PROJECT_FORM = {
  id: null,
  slug: '',
  title: '',
  subtitle_en: '',
  subtitle_id: '',
  description_en: '',
  description_id: '',
  problem_en: '',
  problem_id: '',
  features_en: '',
  features_id: '',
  tech_stack: '',
  github_url: '',
  live_demo_url: '',
  is_featured: false,
  is_published: true,
  sort_order: 10,
};

export default function AdminDashboard({ onBackHome }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState('messages');
  const [notice, setNotice] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0, replied: 0, archived: 0 });
  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [contentRows, setContentRows] = useState([]);
  const [contentDraft, setContentDraft] = useState({
    key: 'hero.intro',
    section: 'hero',
    value_en: '',
    value_id: '',
  });

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => sub?.subscription?.unsubscribe();
  }, []);

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token || ''}`,
    }),
    [session],
  );

  const fetchAllAdminData = useCallback(async () => {
    if (!session?.access_token) return;
    setLoadingData(true);
    setNotice(null);
    try {
      const [msgRes, projRes, contentRes] = await Promise.all([
        fetch('/api/messages', { headers: authHeaders() }),
        fetch('/api/projects?includeUnpublished=true', { headers: authHeaders() }),
        fetch('/api/content', { headers: authHeaders() }),
      ]);

      if (msgRes.status === 401 || msgRes.status === 403) {
        setNotice({
          type: 'error',
          text: 'Your account is authenticated, but not authorized in public.admin_users or ADMIN_EMAILS.',
        });
        setLoadingData(false);
        return;
      }

      if (msgRes.ok) {
        const m = await msgRes.json();
        setMessages(m.messages || []);
        if (m.stats) setStats(m.stats);
      }
      if (projRes.ok) {
        const p = await projRes.json();
        setProjects(p.projects || []);
      }
      if (contentRes.ok) {
        const c = await contentRes.json();
        const rows = c.rows || [];
        setContentRows(rows);
        if (rows.length > 0 && !contentDraft.value_en) {
          setContentDraft(rows[0]);
        }
      }
    } catch {
      setNotice({
        type: 'warning',
        text: 'Unable to reach /api/* endpoints. Deploy on Vercel or run `vercel dev` to manage backend data.',
      });
    } finally {
      setLoadingData(false);
    }
  }, [session, authHeaders, contentDraft.value_en]);

  useEffect(() => {
    if (session?.access_token) {
      fetchAllAdminData();
    }
  }, [session?.access_token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginBusy(true);
    setLoginError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        setLoginError(error.message || 'Sign-in failed.');
      } else {
        setLoginPassword('');
      }
    } catch {
      setLoginError('Unexpected error while signing in.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setMessages([]);
  };

  const updateMessageStatus = async (id, status) => {
    const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      fetchAllAdminData();
      setNotice({ type: 'success', text: `Message marked as ${status}.` });
    } else {
      setNotice({ type: 'error', text: 'Failed to update message status.' });
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm('Delete this message permanently?')) return;
    const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      fetchAllAdminData();
      setNotice({ type: 'success', text: 'Message deleted.' });
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    const payload = {
      slug: projectForm.slug.trim().toLowerCase(),
      title: projectForm.title.trim(),
      subtitle_en: projectForm.subtitle_en.trim(),
      subtitle_id: projectForm.subtitle_id.trim(),
      description_en: projectForm.description_en.trim(),
      description_id: projectForm.description_id.trim(),
      problem_en: projectForm.problem_en.trim(),
      problem_id: projectForm.problem_id.trim(),
      features_en: projectForm.features_en
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      features_id: projectForm.features_id
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tech_stack: projectForm.tech_stack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      github_url: projectForm.github_url.trim(),
      live_demo_url: projectForm.live_demo_url.trim(),
      is_featured: Boolean(projectForm.is_featured),
      is_published: Boolean(projectForm.is_published),
      sort_order: Number(projectForm.sort_order) || 0,
    };

    const isEdit = Boolean(projectForm.id);
    const url = isEdit
      ? `/api/projects/${encodeURIComponent(projectForm.id)}`
      : '/api/projects';

    const res = await fetch(url, {
      method: isEdit ? 'PATCH' : 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setProjectForm(EMPTY_PROJECT_FORM);
      setNotice({ type: 'success', text: isEdit ? 'Project updated.' : 'Project created.' });
      fetchAllAdminData();
    } else {
      const err = await res.json().catch(() => ({}));
      setNotice({ type: 'error', text: err.error || 'Could not save project.' });
    }
  };

  const editProject = (proj) => {
    setProjectForm({
      id: proj.id,
      slug: proj.slug || '',
      title: proj.title || '',
      subtitle_en: proj.subtitle_en || '',
      subtitle_id: proj.subtitle_id || '',
      description_en: proj.description_en || '',
      description_id: proj.description_id || '',
      problem_en: proj.problem_en || '',
      problem_id: proj.problem_id || '',
      features_en: (proj.features_en || []).join('\n'),
      features_id: (proj.features_id || []).join('\n'),
      tech_stack: (proj.tech_stack || []).join(', '),
      github_url: proj.github_url || '',
      live_demo_url: proj.live_demo_url || '',
      is_featured: Boolean(proj.is_featured),
      is_published: Boolean(proj.is_published),
      sort_order: proj.sort_order ?? 0,
    });
  };

  const deleteProject = async (id) => {
    if (!window.confirm('Delete this project permanently?')) return;
    const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      setNotice({ type: 'success', text: 'Project deleted.' });
      fetchAllAdminData();
    }
  };

  const handleSaveContent = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(contentDraft),
    });
    if (res.ok) {
      setNotice({ type: 'success', text: `Saved content block "${contentDraft.key}".` });
      fetchAllAdminData();
    } else {
      const err = await res.json().catch(() => ({}));
      setNotice({ type: 'error', text: err.error || 'Failed to update content.' });
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="admin-shell">
        <div className="admin-login-wrap">
          <div className="admin-login-card">
            <div className="admin-brand">
              <Lock size={22} />
              <span>ZACKY Admin Dashboard</span>
            </div>
            <div className="form-alert warning" style={{ marginTop: 0 }}>
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Supabase Auth is not configured in this environment yet. Set{' '}
                <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (plus
                server-side variables listed in <code>.env.example</code>) to enable admin login.
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-ink-soft)' }}>
              No hardcoded credentials are shipped with this project. Follow{' '}
              <code>DATABASE.md</code> to provision your initial admin account securely.
            </p>
            <button type="button" className="btn btn-yellow" onClick={onBackHome}>
              <ArrowLeft size={16} />
              Back to Portfolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="admin-shell">
        <div className="admin-login-wrap">
          <div className="admin-login-card" style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 700 }}>Checking authentication session…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="admin-shell">
        <div className="admin-login-wrap">
          <form className="admin-login-card" onSubmit={handleLogin}>
            <div className="admin-brand">
              <Lock size={22} />
              <span>ZACKY Admin Sign In</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-ink-soft)' }}>
              Sign in with your Supabase Auth administrator account.
            </p>
            <div className="field">
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            {loginError && <div className="form-alert error" style={{ marginTop: 0 }}>{loginError}</div>}
            <button type="submit" className="btn btn-yellow" disabled={loginBusy}>
              {loginBusy ? 'Signing in...' : 'Sign In'}
            </button>
            <button type="button" className="btn btn-white btn-sm" onClick={onBackHome}>
              <ArrowLeft size={15} />
              Back to Portfolio
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <div className="admin-container">
        <header className="admin-topbar">
          <div className="admin-brand">
            <span className="nav-brand-dot" aria-hidden="true" />
            <span>ZACKY Admin</span>
            <span className="tag tag-mint">{session.user?.email}</span>
          </div>
          <div className="admin-row-actions">
            <button type="button" className="btn btn-white btn-sm" onClick={fetchAllAdminData} disabled={loadingData}>
              <RefreshCw size={14} />
              Refresh
            </button>
            <button type="button" className="btn btn-sky btn-sm" onClick={onBackHome}>
              <ArrowLeft size={14} />
              View Site
            </button>
            <button type="button" className="btn btn-pink btn-sm" onClick={handleLogout}>
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </header>

        {notice && (
          <div className={`form-alert ${notice.type}`} style={{ marginTop: 0 }} role="status">
            {notice.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{notice.text}</span>
          </div>
        )}

        <div className="admin-stats">
          <div className="admin-stat yellow">
            <div className="admin-stat-num">{stats.total}</div>
            <div className="admin-stat-label">Total Messages</div>
          </div>
          <div className="admin-stat pink">
            <div className="admin-stat-num">{stats.unread}</div>
            <div className="admin-stat-label">Unread</div>
          </div>
          <div className="admin-stat sky">
            <div className="admin-stat-num">{stats.read}</div>
            <div className="admin-stat-label">Read</div>
          </div>
          <div className="admin-stat mint">
            <div className="admin-stat-num">{stats.replied}</div>
            <div className="admin-stat-label">Replied</div>
          </div>
        </div>

        <nav className="admin-tabs" aria-label="Admin sections">
          <button
            type="button"
            className={`admin-tab ${tab === 'messages' ? 'is-active' : ''}`}
            onClick={() => setTab('messages')}
          >
            <Mail size={16} />
            Messages ({stats.total})
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === 'projects' ? 'is-active' : ''}`}
            onClick={() => setTab('projects')}
          >
            <FolderKanban size={16} />
            Projects ({projects.length})
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === 'content' ? 'is-active' : ''}`}
            onClick={() => setTab('content')}
          >
            <FileText size={16} />
            Portfolio Content
          </button>
        </nav>

        {tab === 'messages' && (
          <section className="admin-panel">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>Contact Inbox</h2>
            {messages.length === 0 ? (
              <div className="admin-empty">No contact messages yet.</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Subject & Message</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {messages.map((msg) => (
                      <tr key={msg.id}>
                        <td>
                          <strong>{msg.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                            {msg.email}
                          </div>
                        </td>
                        <td>
                          <strong>{msg.subject}</strong>
                          <div style={{ fontSize: '0.84rem', color: 'var(--color-ink-soft)', marginTop: '0.2rem', whiteSpace: 'pre-wrap' }}>
                            {msg.message}
                          </div>
                        </td>
                        <td>
                          <span className={`tag ${msg.status === 'unread' ? 'tag-solid-pink' : msg.status === 'replied' ? 'tag-solid-mint' : 'tag-yellow'}`}>
                            {msg.status}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                          {new Date(msg.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button type="button" className="btn btn-white btn-sm" onClick={() => updateMessageStatus(msg.id, 'read')}>
                              Read
                            </button>
                            <button type="button" className="btn btn-mint btn-sm" onClick={() => updateMessageStatus(msg.id, 'replied')}>
                              Replied
                            </button>
                            <button type="button" className="btn btn-pink btn-sm" onClick={() => deleteMessage(msg.id)} aria-label="Delete message">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === 'projects' && (
          <section className="admin-panel">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>Manage Projects</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {projects.map((p) => (
                <div key={p.id} className="admin-item-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <strong>{p.title}</strong>{' '}
                      <span className="tag">{p.slug}</span>{' '}
                      {p.is_featured && <span className="tag tag-solid-yellow">Featured</span>}{' '}
                      {!p.is_published && <span className="tag tag-pink">Draft</span>}
                    </div>
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn-sky btn-sm" onClick={() => editProject(p)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-pink btn-sm" onClick={() => deleteProject(p.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-soft)' }}>{p.description_en}</p>
                </div>
              ))}
            </div>

            <form className="admin-item-card" onSubmit={handleSaveProject} style={{ background: 'var(--color-white)', marginTop: '0.5rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                {projectForm.id ? 'Edit Project' : 'Add New Project'}
              </h3>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label htmlFor="proj-title">Title</label>
                  <input id="proj-title" required value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-slug">Slug (lowercase-hyphens)</label>
                  <input id="proj-slug" required value={projectForm.slug} onChange={(e) => setProjectForm({ ...projectForm, slug: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-sub-en">Subtitle (EN)</label>
                  <input id="proj-sub-en" value={projectForm.subtitle_en} onChange={(e) => setProjectForm({ ...projectForm, subtitle_en: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-sub-id">Subtitle (ID)</label>
                  <input id="proj-sub-id" value={projectForm.subtitle_id} onChange={(e) => setProjectForm({ ...projectForm, subtitle_id: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-desc-en">Description (EN)</label>
                  <textarea id="proj-desc-en" required value={projectForm.description_en} onChange={(e) => setProjectForm({ ...projectForm, description_en: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-desc-id">Description (ID)</label>
                  <textarea id="proj-desc-id" required value={projectForm.description_id} onChange={(e) => setProjectForm({ ...projectForm, description_id: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-stack">Tech Stack (comma separated)</label>
                  <input id="proj-stack" value={projectForm.tech_stack} onChange={(e) => setProjectForm({ ...projectForm, tech_stack: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-github">GitHub URL</label>
                  <input id="proj-github" type="url" value={projectForm.github_url} onChange={(e) => setProjectForm({ ...projectForm, github_url: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-demo">Live Demo URL</label>
                  <input id="proj-demo" type="url" value={projectForm.live_demo_url} onChange={(e) => setProjectForm({ ...projectForm, live_demo_url: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="proj-sort">Sort Order</label>
                  <input id="proj-sort" type="number" value={projectForm.sort_order} onChange={(e) => setProjectForm({ ...projectForm, sort_order: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                  <input type="checkbox" checked={projectForm.is_featured} onChange={(e) => setProjectForm({ ...projectForm, is_featured: e.target.checked })} />
                  Featured
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                  <input type="checkbox" checked={projectForm.is_published} onChange={(e) => setProjectForm({ ...projectForm, is_published: e.target.checked })} />
                  Published
                </label>
              </div>
              <div className="admin-row-actions">
                <button type="submit" className="btn btn-mint btn-sm">
                  {projectForm.id ? <Save size={14} /> : <Plus size={14} />}
                  {projectForm.id ? 'Update Project' : 'Create Project'}
                </button>
                {projectForm.id && (
                  <button type="button" className="btn btn-white btn-sm" onClick={() => setProjectForm(EMPTY_PROJECT_FORM)}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        {tab === 'content' && (
          <section className="admin-panel">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>Portfolio Content Blocks</h2>
            <div className="admin-row-actions">
              {contentRows.map((row) => (
                <button
                  key={row.key}
                  type="button"
                  className={`btn btn-sm ${contentDraft.key === row.key ? 'btn-yellow' : 'btn-white'}`}
                  onClick={() => setContentDraft(row)}
                >
                  {row.key}
                </button>
              ))}
            </div>
            <form onSubmit={handleSaveContent} className="form-grid" style={{ marginTop: '0.5rem' }}>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label htmlFor="content-key">Key</label>
                  <input id="content-key" required value={contentDraft.key} onChange={(e) => setContentDraft({ ...contentDraft, key: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="content-section">Section</label>
                  <input id="content-section" required value={contentDraft.section} onChange={(e) => setContentDraft({ ...contentDraft, section: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="content-en">English Text</label>
                <textarea id="content-en" value={contentDraft.value_en} onChange={(e) => setContentDraft({ ...contentDraft, value_en: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="content-id">Indonesian Text</label>
                <textarea id="content-id" value={contentDraft.value_id} onChange={(e) => setContentDraft({ ...contentDraft, value_id: e.target.value })} />
              </div>
              <div>
                <button type="submit" className="btn btn-mint btn-sm">
                  <Save size={15} />
                  Save Content Block
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
