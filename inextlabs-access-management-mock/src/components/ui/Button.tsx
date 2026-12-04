import { ButtonHTMLAttributes, ReactNode } from "react";
export function Button({ children, variant="primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary"|"secondary"|"ghost"|"danger"; children: ReactNode }) {
  return <button className={`btn btn-${variant}`} {...props}>{children}</button>;
}
