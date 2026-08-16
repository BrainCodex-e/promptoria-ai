import React from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
export default function QuestFrame({title,subtitle,npc,children}){return <main className="quest-page" dir="rtl"><header className="quest-head"><Link to="/" className="icon-btn" aria-label="חזרה לכפר"><ArrowRight/></Link><div><h1>{title}</h1><p>{subtitle}</p></div><div className="npc-mini">{npc}</div></header><section className="quest-card">{children}</section></main>}