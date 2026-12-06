import React from 'react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
function restore() {
  try { const value = JSON.parse(sessionStorage.getItem('webscraper-session')); return value?.token && value?.user?.name ? value : null; }
  catch { return null; }
}
export default class App extends React.Component {
  state = { session: restore(), register: false };
  login = session => {
    sessionStorage.setItem('webscraper-session', JSON.stringify(session));
    this.setState({ session });
  };
  logout = () => {
    sessionStorage.removeItem('webscraper-session');
    this.setState({ session: null, register: false });
  };
  render() {
    return this.state.session ? <Dashboard session={this.state.session} onLogout={this.logout}/> : <Auth register={this.state.register} onMode={register => this.setState({ register })} onLogin={this.login}/>;
  }
}
