import { ReactNode } from "react";
export function Field({label,required,children,hint}: {label:string;required?:boolean;children:ReactNode;hint?:string}) {
 return <label className="field"><span className="field-label">{label}{required&&<em> *</em>}</span>{children}{hint&&<small className="field-hint">{hint}</small>}</label>;
}
