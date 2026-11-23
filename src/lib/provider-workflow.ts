export type LeadStatus = 'nouveau' | 'contacte' | 'qualifie' | 'non_abouti';
export type CloseReason = 'unreachable' | 'out_of_scope' | 'declined' | 'other';
export function canTransition(from: LeadStatus, to: LeadStatus, reason?: CloseReason) {
  return (from === 'nouveau' && to === 'contacte') || (from === 'contacte' && (to === 'qualifie' || (to === 'non_abouti' && Boolean(reason))));
}
export function leadTab(status: LeadStatus) { return status === 'nouveau' ? 'new' : status === 'contacte' ? 'contact' : 'closed'; }
