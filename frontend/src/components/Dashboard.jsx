import React from 'react';
import { api } from '../api';
import Record from './Record';

export default class Dashboard extends React.Component {
  state = { tab: 'overview', records: [], url: '', result: null, busy: false, loading: true, error: '', message: '', search: '', deleting: '' };
  componentDidMount() { this.load(); }
  request = (path, options = {}) => api(path, { ...options, token: this.props.session.token });
  fail = err => {
    if (err.status === 401) this.props.onLogout();
    else this.setState({ error: err.message });
  };
  load = async () => {
    this.setState({ loading: true, error: '' });
    try { this.setState({ records: await this.request('/scrapes') }); }
    catch (err) { this.fail(err); }
    finally { this.setState({ loading: false }); }
  };
  select = tab => {
    this.setState({ tab, error: '', message: '' });
    if (tab === 'saved' || tab === 'overview') this.load();
  };
  scrape = async e => {
    e.preventDefault();
    this.setState({ busy: true, error: '', message: '', result: null });
    try {
      const record = await this.request('/scrapes', { method: 'POST', body: { url: this.state.url.trim() } });
      this.setState(s => ({ result: record, records: [record, ...s.records].slice(0, 100), message: 'Website scraped and saved successfully.' }));
    } catch (err) { this.fail(err); }
    finally { this.setState({ busy: false }); }
  };
  remove = async id => {
    if (!window.confirm('Delete this saved record permanently?')) return;
    this.setState({ error: '', message: '', deleting: id });
    try {
      await this.request('/scrapes/' + id, { method: 'DELETE' });
      this.setState(s => ({ records: s.records.filter(r => r._id !== id), result: s.result?._id === id ? null : s.result, message: 'Record deleted successfully.' }));
    } catch (err) { this.fail(err); }
    finally { this.setState({ deleting: '' }); }
  };
  render() {
    const { session, onLogout } = this.props;
    const { tab, records, url, result, busy, loading, error, message, search, deleting } = this.state;
    const visible = records.filter(r => (r.title + ' ' + r.url).toLowerCase().includes(search.toLowerCase()));
    return <div className="workspace">
      <aside className="sidebar"><div className="brand"><span className="logo">W</span> WebScraper</div>
        <p className="nav-label">WORKSPACE</p>
        { [['overview', '01', 'Dashboard'], ['scrape', '02', 'Scrape website'], ['saved', '03', 'Saved records']].map(([id, num, label]) => <button key={id} className={'nav ' + (tab === id ? 'active' : '')} onClick={() => this.select(id)}><span>{num}</span>{label}</button>) }
        <div className="sidebar-bottom"><p className="nav-label">SIGNED IN AS</p><strong>{session.user.name}</strong><small>{session.user.email}</small><button className="logout" onClick={onLogout}>Sign out</button></div>
      </aside>
      <main className="main"><header className="topbar"><span>Personal workspace / {tab === 'overview' ? 'Dashboard' : tab === 'scrape' ? 'Scrape website' : 'Saved records'}</span><span className="status">● MERN application</span></header>
        {error && <p role="alert" className="notice error">{error}</p>}{message && <p role="status" className="notice success">{message}</p>}
        {tab === 'overview' && <div className="tab-content"><p className="eyebrow">OVERVIEW</p><h1>Welcome, {session.user.name}.</h1><p className="muted">Manage and explore your website data in one place.</p>
          <div className="metrics"><div><span>Saved websites</span><strong>{loading ? '—' : records.length}</strong><small>Latest 100 records</small></div><div><span>Extracted headings</span><strong>{loading ? '—' : records.reduce((n, r) => n + r.headings.length, 0)}</strong><small>Across saved records</small></div><div><span>Collected links</span><strong>{loading ? '—' : records.reduce((n, r) => n + r.links.length, 0)}</strong><small>Across saved records</small></div></div>
          <section className="hero"><p className="eyebrow">START A NEW EXTRACTION</p><h2>Explore a public website</h2><p>Paste a URL to collect its title, meta description, headings, links and text preview.</p><button className="primary" onClick={() => this.select('scrape')}>Scrape a website →</button></section>
          <section className="panel"><h3>Recent activity</h3>{loading ? <p>Loading...</p> : records.length ? records.slice(0, 3).map(r => <div className="recent" key={r._id}><strong>{r.title}</strong><small>{r.url}</small></div>) : <p className="muted">No saved websites yet. Start your first extraction.</p>}</section></div>}
        {tab === 'scrape' && <div className="tab-content"><p className="eyebrow">EXTRACTION</p><h1>Scrape a website</h1><p className="muted">Enter a public HTTP or HTTPS URL. Results are automatically saved.</p><section className="panel"><form onSubmit={this.scrape}><label>Website URL<input type="url" required maxLength="2048" value={url} onChange={e => this.setState({ url: e.target.value })} placeholder="https://example.com/"/></label><p className="muted">Use websites you are permitted to scrape. JavaScript-rendered pages may return limited data.</p><button className="primary" disabled={busy}>{busy ? 'Extracting website...' : 'Scrape & save'}</button></form></section>{result && <Record record={result}/>}</div>}
        {tab === 'saved' && <div className="tab-content"><p className="eyebrow">YOUR COLLECTION</p><h1>Saved records</h1><p className="muted">Retrieve, search and delete your latest 100 extractions.</p><div className="search-row"><input aria-label="Search records" value={search} onChange={e => this.setState({ search: e.target.value })} placeholder="Search title or website URL"/><button onClick={this.load} className="secondary">Refresh</button></div>{loading ? <p>Loading records...</p> : visible.length ? visible.map(r => <Record key={r._id} record={r} onDelete={deleting ? null : this.remove}/>) : <section className="panel muted">No matching saved records.</section>}</div>}
      </main></div>;
  }
}
