import { ReactNode } from "react";
export function EmptyState({icon,title,description}: {icon:ReactNode;title:string;description:string}) {
 return <div className="empty-state"><div className="empty-icon">{icon}</div><strong>{title}</strong><p>{description}</p></div>;
}
