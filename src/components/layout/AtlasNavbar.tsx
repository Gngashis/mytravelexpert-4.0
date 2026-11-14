import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';

const links = [{ label: 'Destinations', to: '/destinations' }, { label: 'Journeys', to: '/packages' }, { label: 'Travel Studio', to: '/planner' }, { label: 'Journal', to: '/magazine' }];
export const AtlasNavbar: React.FC = () => {
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false); const location = useLocation();
  useEffect(() => { const listener = () => setScrolled(window.scrollY > 28); window.addEventListener('scroll', listener, { passive: true }); return () => window.removeEventListener('scroll', listener); }, []);
  useEffect(() => setOpen(false), [location.pathname]);
  return <header className={`atlas-nav ${scrolled ? 'is-scrolled' : ''}`}><div className="atlas-nav__inner"><Link className="atlas-logo" to="/" aria-label="MyTravelExpert home">MYTRAVEL<span>EXPERT</span></Link><nav aria-label="Primary navigation">{links.map(link => <Link key={link.to} to={link.to}>{link.label}</Link>)}</nav><div className="atlas-nav__actions"><button onClick={() => openQuickEnquiry({ type: 'custom', title: 'Plan a Himalayan journey' })}>Plan a journey <ArrowUpRight size={15} /></button><button className="atlas-menu-button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div></div>{open && <div className="atlas-mobile-menu">{links.map(link => <Link key={link.to} to={link.to}>{link.label}</Link>)}<button onClick={() => openQuickEnquiry({ type: 'custom', title: 'Plan a Himalayan journey' })}>Start a journey <ArrowUpRight size={16} /></button></div>}</header>;
};
