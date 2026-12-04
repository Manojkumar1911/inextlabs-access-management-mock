export function formatDate(value:string) {
  return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(value));
}
export function initials(name:string) { return name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase(); }
