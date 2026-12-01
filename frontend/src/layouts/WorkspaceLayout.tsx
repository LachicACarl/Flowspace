import {useEffect,useState} from 'react';
import {NavLink,Outlet,useNavigate} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {Home,NotebookPen,FileText,Star,Clock3,CheckSquare,Database,Trash2,Settings,Search,ChevronDown,Plus,PanelLeftClose,PanelLeft,Command,Sun,Moon,X} from 'lucide-react';
import {Brand} from '../components/Brand';
import {searchService} from '../services/search.service';
import type {ApiSearchResult} from '../types/api';

const nav=[{label:'WORKSPACE',items:[['Home',Home,'/'],['Quick notes',NotebookPen,'/notes'],['Private pages',FileText,'/pages'],['Shared pages',Star,'/shared'],['Favorites',Star,'/favorites'],['Recent pages',Clock3,'/recent']]},{label:'MANAGE',items:[['Tasks',CheckSquare,'/tasks'],['Databases',Database,'/databases'],['Trash',Trash2,'/trash']]},{label:'PREFERENCES',items:[['Settings',Settings,'/settings']]}] as const;

export function WorkspaceLayout(){
 const [collapsed,setCollapsed]=useState(false),[dark,setDark]=useState(false),[profileOpen,setProfileOpen]=useState(false);
 const navigate=useNavigate();
 return <div className={`app-shell ${dark?'dark':''}`}><aside className={`sidebar ${collapsed?'collapsed':''}`}>
  <div className="side-top"><Brand small={collapsed}/>{!collapsed&&<button className="icon-btn subtle" onClick={()=>setCollapsed(true)} aria-label="Collapse sidebar"><PanelLeftClose size={17}/></button>}{collapsed&&<button className="icon-btn subtle" onClick={()=>setCollapsed(false)} aria-label="Expand sidebar"><PanelLeft size={17}/></button>}</div>
  <div className="workspace-switch"><span className="workspace-mark">M</span>{!collapsed&&<><span><b>Maya's workspace</b><small>Free plan ? demo</small></span><ChevronDown size={15}/></>}</div>
  <button className="search-trigger" onClick={()=>window.dispatchEvent(new Event('open-search'))}><Search size={16}/>{!collapsed&&<><span>Search anything</span><kbd><Command size={11}/> K</kbd></>}</button>
  <nav>{nav.map(section=><div className="nav-section" key={section.label}>{!collapsed&&<div className="nav-label">{section.label}</div>}{section.items.map(([label,Icon,to])=><NavLink key={label} to={to} end={to==='/'} title={collapsed?label:undefined} className={({isActive})=>`nav-item ${isActive?'active':''}`}><Icon size={17}/>{!collapsed&&<span>{label}</span>}{!collapsed&&label==='Tasks'&&<em>3</em>}</NavLink>)}</div>)}</nav>
  <div className="side-pages">{!collapsed&&<><div className="side-pages-title">YOUR PAGES<button className="icon-btn tiny" aria-label="Create a page" onClick={()=>navigate('/editor/new')}><Plus size={14}/></button></div>{[['??','Product launch plan'],['?','Brand voice & tone'],['??','Meeting notes']].map(([icon,title])=><button className="page-link" key={title} onClick={()=>navigate('/editor/p1')}><span>{icon}</span>{title}</button>)}</>}</div>
  <div className="side-bottom"><button className="theme-toggle" onClick={()=>setDark(!dark)}>{dark?<Sun size={16}/>:<Moon size={16}/ >}{!collapsed&&<span>{dark?'Light mode':'Appearance'}</span>}</button>
   <div className="profile-wrap"><button className="profile" aria-expanded={profileOpen} onClick={()=>setProfileOpen(!profileOpen)}><div className="avatar">MC</div>{!collapsed&&<><span><b>Maya Chen</b><small>Demo account</small></span><ChevronDown size={15}/></>}</button>{profileOpen&&<div className="profile-menu"><button onClick={()=>{navigate('/settings/accounts');setProfileOpen(false)}}>Account administration</button><button onClick={()=>{navigate('/settings');setProfileOpen(false)}}>Workspace settings</button><small>Local demonstration only</small></div>}</div>
  </div></aside>
  <main className="main-area"><header className="topbar"><div className="breadcrumbs"><span>Maya's workspace</span><span className="crumb-slash">/</span><b>Flowspace</b></div><div className="top-actions"><span className="save-cloud">? Demo workspace</span><button className="avatar avatar-small" aria-label="Open account menu" onClick={()=>setProfileOpen(!profileOpen)}>MC</button></div></header><div className="content"><Outlet/></div></main><SearchOverlay/></div>
}

function SearchOverlay(){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[recent,setRecent]=useState<string[]>([]);const navigate=useNavigate();
 const normalized=query.trim();
 const {data:results=[],isFetching,isError,error}=useQuery({queryKey:['global-search',normalized],queryFn:()=>searchService.search(normalized),enabled:open&&normalized.length>0,staleTime:10_000});
 useEffect(()=>{const listener=()=>{setQuery('');setOpen(true)};const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setQuery('');setOpen(true)}if(e.key==='Escape')setOpen(false)};window.addEventListener('open-search',listener);window.addEventListener('keydown',key);return()=>{window.removeEventListener('open-search',listener);window.removeEventListener('keydown',key)}},[]);
 const openResult=(result:ApiSearchResult)=>{setRecent(current=>[result.title,...current.filter(item=>item!==result.title)].slice(0,5));setOpen(false);navigate(result.type==='page'?`/editor/${result.id}`:result.type==='task'?'/tasks':'/databases')};
 if(!open)return null;
 return <div className="overlay" onClick={()=>setOpen(false)}><section className="search-modal" role="dialog" aria-modal="true" aria-label="Global search" onClick={e=>e.stopPropagation()}><div className="search-input"><Search size={19}/><input autoFocus aria-label="Search workspace" placeholder="Search pages and tasks..." value={query} onChange={e=>setQuery(e.target.value)}/><button className="icon-btn tiny" onClick={()=>setOpen(false)} aria-label="Close search"><X size={15}/></button></div><div className="search-results"><div className="search-hint">{normalized?'RESULTS':recent.length?'RECENT SEARCHES':'SEARCH YOUR WORKSPACE'}</div>{normalized&&isFetching&&<p className="search-state">Searching?</p>}{normalized&&isError&&<p className="search-state error-text">{error instanceof Error?error.message:'Search is unavailable.'}</p>}{normalized&&!isFetching&&!isError&&results.length===0&&<p className="search-state">No pages or tasks matched. Try another search.</p>}{normalized&&results.map(result=><button className="result-row" key={`${result.type}-${result.id}`} onClick={()=>openResult(result)}><span className="result-icon">{result.type==='page'?'??':result.type==='task'?'?':'?'}</span><span>{result.title}</span><small>{result.type}</small></button>)}{!normalized&&recent.map(item=><button className="result-row" key={item} onClick={()=>setQuery(item)}><Clock3 size={15}/><span>{item}</span></button>)}<div className="search-footer">Esc to close <span>Search results use demo data unless API mode is enabled.</span></div></div></section></div>
}
