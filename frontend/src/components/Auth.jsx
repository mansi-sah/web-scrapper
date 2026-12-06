import React from 'react';
import { api } from '../api';

export default class Auth extends React.Component {
  state = { name: '', email: '', password: '', busy: false, error: '', message: '', show: false };
  change = e => this.setState({ [e.target.name]: e.target.value });
  submit = async e => {
    e.preventDefault();
    const { register, onLogin, onMode } = this.props;
    const { name, email, password } = this.state;
    this.setState({ busy: true, error: '', message: '' });
    try {
      const result = await api(register ? '/auth/register' : '/auth/login', {
        method: 'POST', body: register ? { name, email, password } : { email, password }
      });
      if (register) {
        onMode(false);
        this.setState({ password: '', message: result.message });
      } else onLogin(result);
    } catch (err) { this.setState({ error: err.message }); }
    finally { this.setState({ busy: false }); }
  };
  render() {
    const { register, onMode } = this.props;
    const { name, email, password, busy, error, message, show } = this.state;
    return <main className="auth-layout">
      <section className="auth-intro">
        <div className="brand"><span className="logo">W</span> WebScraper<span className="tag">MERN</span></div>
        <div className="intro-copy"><p className="eyebrow">WEBSITE DATA EXPLORER</p>
          <h1>Turn web pages<br/>into useful data.</h1>
          <p>Extract titles, headings, links and readable content from public websites. Organize everything in your personal workspace.</p>
          <div className="feature-strip"><span>01 / Extract</span><span>02 / Store</span><span>03 / Explore</span></div>
        </div><small>Web Application Projects with React · CSE 3395</small>
      </section>
      <section className="auth-panel"><div className="auth-card">
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
        <p className="muted">{register ? 'Start collecting website data.' : 'Sign in to access your saved records.'}</p>
        <form onSubmit={this.submit}>
          {register && <label>Full name<input name="name" value={name} onChange={this.change} minLength="2" maxLength="80" required placeholder="Your full name" autoComplete="name"/></label>}
          <label>Email address<input type="email" name="email" value={email} onChange={this.change} required placeholder="you@example.com" autoComplete="email"/></label>
          <label>Password<div className="password-field"><input name="password" type={show ? 'text' : 'password'} value={password} onChange={this.change} required minLength={register ? 8 : undefined} maxLength="72" placeholder={register ? 'At least 8 characters' : 'Enter your password'} autoComplete={register ? 'new-password' : 'current-password'}/><button type="button" className="text-button" onClick={() => this.setState({ show: !show })}>{show ? 'Hide' : 'Show'}</button></div></label>
          {error && <p role="alert" className="notice error">{error}</p>}
          {message && <p role="status" className="notice success">{message}</p>}
          <button className="primary wide" disabled={busy}>{busy ? 'Please wait...' : register ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="switch">{register ? 'Already have an account?' : 'New to WebScraper?'} <button className="text-button" onClick={() => { this.setState({ error: '', message: '' }); onMode(!register); }}>{register ? 'Sign in' : 'Create an account'}</button></p>
      </div></section>
    </main>;
  }
}
