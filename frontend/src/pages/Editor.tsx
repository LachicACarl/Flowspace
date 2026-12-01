import {useCallback,useEffect,useRef,useState} from 'react';
import {useCreateBlockNote} from '@blocknote/react';
import {BlockNoteView} from '@blocknote/mantine';
import type {PartialBlock} from '@blocknote/core';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import {ArrowLeft,Star,MoreHorizontal,Plus,Check,ChevronRight} from 'lucide-react';
import {useNavigate,useParams} from 'react-router-dom';
import {pages} from '../data/mock';

type SaveState='Saved'|'Saving'|'Unsaved changes'|'Save failed';
function readDraft(id:string):{title?:string;blocks?:PartialBlock[]}|null{try{const value=localStorage.getItem(`flowspace:draft:${id}`);return value?JSON.parse(value) as {title?:string;blocks?:PartialBlock[]}:null}catch{return null}}
export function EditorPage(){
 const {id='new'}=useParams(),navigate=useNavigate(),page=pages.find(item=>item.id===id);const [draft]=useState(()=>readDraft(id));
 const [title,setTitle]=useState(draft?.title??page?.title??'Untitled page'),[saved,setSaved]=useState<SaveState>('Saved'),[favorite,setFavorite]=useState(()=>localStorage.getItem(`flowspace:favorite:${id}`)==='true'),timer=useRef<number|undefined>(undefined);
 const initialContent=draft?.blocks?.length?draft.blocks:[{type:'heading',content:'Make this space your own'},{type:'paragraph',content:'Start writing, capture a thought, or build out your next big idea. Everything you need can live right here.'},{type:'heading',content:'A few ideas to get started'},{type:'bulletListItem',content:'Use bold to bring attention to the important bits'},{type:'bulletListItem',content:'Create a list and take things one step at a time'},{type:'bulletListItem',content:'Type / to see what you can add'},{type:'quote',content:'Good things take the time they take. You are right where you need to be.'}] as PartialBlock[];
 const editor=useCreateBlockNote({initialContent});
 const persist=useCallback(()=>{setSaved('Unsaved changes');if(timer.current)window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{setSaved('Saving');try{localStorage.setItem(`flowspace:draft:${id}`,JSON.stringify({title,blocks:editor.document}));setSaved('Saved')}catch{setSaved('Save failed')}},250)},[editor,id,title]);
 useEffect(()=>()=>{if(timer.current)window.clearTimeout(timer.current)},[]);
 const toggleFavorite=()=>{const next=!favorite;setFavorite(next);localStorage.setItem(`flowspace:favorite:${id}`,String(next))};
 return <div className="editor-page"><div className="editor-crumb"><button onClick={()=>navigate(-1)}><ArrowLeft size={15}/> Back</button><ChevronRight size={13}/><span>{page?.category??'Private pages'}</span><ChevronRight size={13}/><b>{title}</b><span className={`save-state ${saved==='Save failed'?'error-text':''}`}>{saved==='Saved'?<Check size={13}/>:null}{saved}</span></div><div className="editor-canvas"><div className="editor-icon" aria-hidden="true">{page?.icon??'??'}</div><div className="editor-title-row"><input aria-label="Page title" value={title} onChange={event=>{setTitle(event.target.value);setSaved('Unsaved changes')}} onBlur={persist}/><button className={`icon-btn ${favorite?'favorite-active':''}`} aria-label={favorite?'Remove favorite':'Add to favorites'} aria-pressed={favorite} onClick={toggleFavorite}><Star size={17}/></button><MoreHorizontal size={18} aria-hidden="true"/></div><div className="editor-meta">Saved on this device <span>?</span> Demo content is not sent to the API</div><div className="editor-format"><button onClick={()=>editor.focus()}><Plus size={15}/> Add block</button><span>Type <kbd>/</kbd> for commands</span></div><div className="blocknote-wrap"><BlockNoteView editor={editor} onChange={persist}/></div></div></div>
}
export default EditorPage;
