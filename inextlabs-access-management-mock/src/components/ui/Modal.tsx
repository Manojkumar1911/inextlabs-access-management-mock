"use client";
import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
export function Modal({ title, subtitle, icon, children, onClose, onSubmit, submitLabel="Save", submitDisabled=false, width="680px" }: {
  title:string; subtitle:string; icon:ReactNode; children:ReactNode; onClose:()=>void; onSubmit:()=>void; submitLabel?:string; submitDisabled?:boolean; width?:string;
}) {
  useEffect(() => { const fn=(e:KeyboardEvent)=>{if(e.key==="Escape")onClose()}; window.addEventListener("keydown",fn); return()=>window.removeEventListener("keydown",fn); },[onClose]);
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section className="modal" style={{maxWidth:width}}>
      <header className="modal-header"><div className="modal-icon">{icon}</div><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-btn close-btn" onClick={onClose}><X size={19}/></button></header>
      <div className="modal-body">{children}</div>
      <footer className="modal-footer"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={onSubmit} disabled={submitDisabled}>{submitLabel}</Button></footer>
    </section>
  </div>;
}
