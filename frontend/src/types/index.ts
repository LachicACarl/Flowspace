export type Task = { id: string; title: string; project: string; status: 'todo' | 'in_progress' | 'done'; priority: 'low' | 'medium' | 'high'; due: string };
export type Page = { id: string; title: string; icon: string; updated: string; category: string };
export type Account = { id: string; name: string; email: string; role: 'owner' | 'admin' | 'editor' | 'viewer'; status: 'active' | 'inactive'; created: string; lastActive: string };
