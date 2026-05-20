'use client';

import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit, 
  Sparkles, 
  Cpu, 
  ChevronRight,
  BookMarked,
  Layers,
  X,
  Search,
  Activity,
  User,
  Clock,
  ArrowRight,
  Scale,
  PlusCircle,
  Link2,
  Unlink2,
  History,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  SlidersHorizontal,
  ShieldAlert
} from 'lucide-react';
import { KnowledgeDoc, Project, Task, Client, WorkspaceMember } from '../lib/types';
import { cn } from '../lib/utils';

// Pure, outer-scoped helper functions to keep component pure & compliant with React Hook rules
function getTimestamp(): string {
  return new Date().toISOString();
}

function getUniqueId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).substring(2, 9)}`;
}

function getLocaleTimeString(): string {
  return new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

interface DocumentRelationMetadata {
  id: string; // matches doc.id
  status: 'draft' | 'in_review' | 'approved' | 'deprecated' | 'archived';
  rbac_role_restriction: 'owner' | 'admin' | 'manager' | 'member' | 'guest'; 
  owner_id: string; // workspace member id
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  compliance_category: 'Regulatory' | 'Safety' | 'Financial & Tax' | 'Corporate Policy' | 'Operational SLA' | 'N/A';
  linked_project_ids: string[];
  linked_task_ids: string[];
  linked_client_ids: string[];
  stale_status: 'fresh' | 'attention_required' | 'critical_stale';
  tags: string[];
  revision_history: {
    id: string;
    version: string;
    date: string;
    author: string;
    description: string;
    approved_by?: string;
  }[];
  procedural_checkmarks: { [key: string]: boolean };
}

interface KnowledgeHubProps {
  docs: KnowledgeDoc[];
  projects: Project[];
  tasks: Task[];
  clients: Client[];
  members: WorkspaceMember[];
  currentMember: WorkspaceMember | null;
  onAddDoc: (title: string, category: string, content: string) => void;
  onUpdateDoc: (doc: KnowledgeDoc) => void;
  onDeleteDoc: (id: string) => void;
}

export const KnowledgeHub: React.FC<KnowledgeHubProps> = ({
  docs,
  projects,
  tasks,
  clients,
  members,
  currentMember,
  onAddDoc,
  onUpdateDoc,
  onDeleteDoc
}) => {
  // Current active doc ID state to drive dynamic lookups
  const [activeDocStateId, setActiveDocStateId] = useState<string | null>(null);

  // Simulated RBAC Role state - Excellent enterprise feel
  const [activeRbacRole, setActiveRbacRole] = useState<'owner' | 'admin' | 'manager' | 'member' | 'viewer'>('manager');

  // Search, Filter and Sorting state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [selectedComplianceFilter, setSelectedComplianceFilter] = useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'title' | 'updated' | 'freshness'>('updated');
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);

  // Layout editing states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // New Doc Fields
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Operational SOPs');
  const [newContent, setNewContent] = useState('');
  const [newOwnerId, setNewOwnerId] = useState('');
  const [newComplianceCat, setNewComplianceCat] = useState<'Regulatory' | 'Safety' | 'Financial & Tax' | 'Corporate Policy' | 'Operational SLA' | 'N/A'>('Operational SLA');
  const [newRiskLevel, setNewRiskLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [newTagsString, setNewTagsString] = useState('SOP, standards, operations');

  // Editing Fields
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editOwnerId, setEditOwnerId] = useState('');
  const [editComplianceCat, setEditComplianceCat] = useState<'Regulatory' | 'Safety' | 'Financial & Tax' | 'Corporate Policy' | 'Operational SLA' | 'N/A'>('Operational SLA');
  const [editRiskLevel, setEditRiskLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [editTagsString, setEditTagsString] = useState('');

  // AI interactive summaries
  const [aiAnalysisType, setAiAnalysisType] = useState<'summary' | 'risk' | 'checklists' | 'impact'>('summary');
  const [aiReport, setAiReport] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Additional relation selection
  const [relationTargetType, setRelationTargetType] = useState<'project' | 'task' | 'client'>('project');
  const [selectedRelationId, setSelectedRelationId] = useState('');

  // Manual Audit Log / Version History inputs
  const [auditComment, setAuditComment] = useState('');
  const [auditVersion, setAuditVersion] = useState('1.1');

  // Lazy initialize state for relational updates - eliminates setState in effects
  const [relationsMap, setRelationsMap] = useState<{ [docId: string]: DocumentRelationMetadata }>(() => {
    if (typeof window === 'undefined') return {};
    const saveKey = 'lutrack-relations-meta';
    const stored = localStorage.getItem(saveKey);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse local metadata storage", e);
      }
    }
    return {};
  });

  // Dynamic selector for active document defaulting to first available doc
  const activeDoc = React.useMemo(() => {
    if (docs.length === 0) return null;
    if (activeDocStateId) {
      const match = docs.find(d => d.id === activeDocStateId);
      if (match) return match;
    }
    return docs[0];
  }, [docs, activeDocStateId]);

  // Purely resolve or seed metadata for any document on the fly
  const getDocMetadata = React.useCallback((docId: string): DocumentRelationMetadata => {
    const existing = relationsMap[docId];
    if (existing) return existing;

    const seedProjId = projects[0]?.id ? [projects[0].id] : [];
    const seedTaskId = tasks[0]?.id ? [tasks[0].id] : [];
    const seedClientId = clients[0]?.id ? [clients[0].id] : [];

    // Distinct defaults
    if (docId === 'doc-1') {
      return {
        id: 'doc-1',
        status: 'approved',
        rbac_role_restriction: 'member',
        owner_id: members[0]?.id || 'mem-operator',
        risk_level: 'high',
        compliance_category: 'Safety',
        linked_project_ids: seedProjId,
        linked_task_ids: seedTaskId,
        linked_client_ids: seedClientId,
        stale_status: 'fresh',
        tags: ['HVAC', 'SOP', 'Cleanroom', 'ISO-Class-7'],
        revision_history: [
          {
            id: 'rev-1',
            version: '1.0',
            date: getTimestamp(),
            author: 'Elena Vance',
            description: 'Initialized raw testing specs and relative draft air pressure offsets.'
          }
        ],
        procedural_checkmarks: {
          'Measure differential static pressures': true,
          'Leak test thermal bypass': false,
          'Verify standard rating placards': true
        }
      };
    }

    if (docId === 'doc-2') {
      return {
        id: 'doc-2',
        status: 'approved',
        rbac_role_restriction: 'manager',
        owner_id: members[1]?.id || members[0]?.id || 'mem-legal',
        risk_level: 'medium',
        compliance_category: 'Regulatory',
        linked_project_ids: projects[1]?.id ? [projects[1].id] : seedProjId,
        linked_task_ids: [],
        linked_client_ids: seedClientId,
        stale_status: 'attention_required',
        tags: ['Subcontract', 'Lien-release', 'Procurement', 'Risk'],
        revision_history: [
          {
            id: 'rev-2-1',
            version: '1.0',
            date: getTimestamp(),
            author: 'Marcus Brody',
            description: 'Prebuilt standard alignment checkboxes for subcontract liability caps.'
          }
        ],
        procedural_checkmarks: {
          'Bond Review': true,
          'Release Forms': false,
          'Safety Logs': true
        }
      };
    }

    return {
      id: docId,
      status: 'draft',
      rbac_role_restriction: 'member',
      owner_id: currentMember?.id || 'mem-member',
      risk_level: 'low',
      compliance_category: 'Corporate Policy',
      linked_project_ids: [],
      linked_task_ids: [],
      linked_client_ids: [],
      stale_status: 'fresh',
      tags: ['SOP', 'Draft'],
      revision_history: [],
      procedural_checkmarks: {}
    };
  }, [relationsMap, projects, tasks, clients, members, currentMember]);

  // Sync to database handler
  const saveRelationsMap = React.useCallback((updated: { [id: string]: DocumentRelationMetadata }) => {
    setRelationsMap(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('lutrack-relations-meta', JSON.stringify(updated));
    }
  }, []);

  // Compute stats purely based on lazy definitions
  const stats = React.useMemo(() => {
    const total = docs.length;
    let approved = 0;
    let staleCount = 0;
    let inReview = 0;
    let linksCount = 0;
    let highRiskCount = 0;

    docs.forEach(doc => {
      const meta = getDocMetadata(doc.id);
      if (meta.status === 'approved') approved++;
      if (meta.status === 'in_review') inReview++;
      if (meta.stale_status !== 'fresh') staleCount++;
      if (meta.risk_level === 'high' || meta.risk_level === 'critical') highRiskCount++;
      linksCount += (meta.linked_project_ids?.length || 0) + (meta.linked_task_ids?.length || 0) + (meta.linked_client_ids?.length || 0);
    });

    const complianceCoverage = total > 0 ? Math.round((approved / total) * 100) : 100;
    const staleRiskPercent = total > 0 ? Math.round((staleCount / total) * 100) : 0;
    const aiCoveragePercent = total > 0 ? 80 : 0;

    let governanceScore = 100;
    if (total > 0) {
      governanceScore -= (staleCount * 15);
      governanceScore -= (inReview * 5);
      governanceScore -= (highRiskCount * 10);
      governanceScore = Math.max(30, Math.min(100, governanceScore));
    }

    return {
      total,
      approved,
      complianceCoverage,
      staleRiskPercent,
      staleCount,
      inReview,
      linksCount,
      highRiskCount,
      governanceScore,
      aiCoveragePercent
    };
  }, [docs, getDocMetadata]);

  // Custom filter and sorting mapping
  const filteredAndSortedDocs = React.useMemo(() => {
    return docs
      .filter(doc => {
        const meta = getDocMetadata(doc.id);
        const complianceCat = meta.compliance_category;
        const approvalState = meta.status;
        const riskLevel = meta.risk_level;

        const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          meta.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCategory = selectedCategoryFilter === 'all' || 
          doc.category.toLowerCase().includes(selectedCategoryFilter.toLowerCase());

        const matchesCompliance = selectedComplianceFilter === 'all' || 
          complianceCat === selectedComplianceFilter;

        const matchesStatus = selectedStatusFilter === 'all' || 
          approvalState === selectedStatusFilter;

        const matchesRisk = selectedRiskFilter === 'all' || 
          riskLevel === selectedRiskFilter;

        return matchesSearch && matchesCategory && matchesCompliance && matchesStatus && matchesRisk;
      })
      .sort((a, b) => {
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        } else if (sortBy === 'freshness') {
          const aMeta = getDocMetadata(a.id);
          const bMeta = getDocMetadata(b.id);
          const aFresh = aMeta.stale_status === 'fresh' ? 1 : 0;
          const bFresh = bMeta.stale_status === 'fresh' ? 1 : 0;
          return bFresh - aFresh;
        } else {
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        }
      });
  }, [docs, getDocMetadata, searchTerm, selectedCategoryFilter, selectedComplianceFilter, selectedStatusFilter, selectedRiskFilter, sortBy]);

  // Draft operations wizard
  const triggerDraftWorkflow = (categoryName: string) => {
    setNewCategory(categoryName);
    setNewTitle('');
    setNewContent('');
    setNewOwnerId(members[0]?.id || '');
    setNewComplianceCat('Operational SLA');
    setNewRiskLevel('medium');
    setNewTagsString('SOP, draft, playbook');
    setIsCreateOpen(true);
  };

  // Submit operations metadata registration
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddDoc(newTitle, newCategory, newContent);

    // Register relations state
    setTimeout(() => {
      const matched = docs.find(d => d.title === newTitle && d.category === newCategory) || docs[docs.length - 1];
      if (matched) {
        const updated = { ...relationsMap };
        updated[matched.id] = {
          id: matched.id,
          status: 'draft',
          rbac_role_restriction: 'member',
          owner_id: newOwnerId || members[0]?.id || 'mem-operator',
          risk_level: newRiskLevel,
          compliance_category: newComplianceCat,
          linked_project_ids: [],
          linked_task_ids: [],
          linked_client_ids: [],
          stale_status: 'fresh',
          tags: newTagsString.split(',').map(s => s.trim()).filter(Boolean),
          revision_history: [
            {
              id: getUniqueId('rev-init'),
              version: '1.0',
              date: getTimestamp(),
              author: currentMember?.name || 'Workspace Auditor',
              description: 'Created operational specification guidelines & initial SOP publishing.'
            }
          ],
          procedural_checkmarks: {}
        };
        saveRelationsMap(updated);
        setActiveDocStateId(matched.id);
      }
    }, 200);

    setIsCreateOpen(false);
  };

  // Start editing documentation attributes
  const handleStartEditing = () => {
    if (!activeDoc) return;
    const meta = getDocMetadata(activeDoc.id);
    setEditTitle(activeDoc.title);
    setEditCategory(activeDoc.category);
    setEditContent(activeDoc.content);
    setEditOwnerId(meta.owner_id);
    setEditComplianceCat(meta.compliance_category);
    setEditRiskLevel(meta.risk_level);
    setEditTagsString(meta.tags.join(', '));
    setIsEditing(true);
  };

  // Save changes
  const handleSaveEdit = () => {
    if (!activeDoc) return;
    if (activeRbacRole === 'viewer') return;

    const updatedDoc: KnowledgeDoc = {
      ...activeDoc,
      title: editTitle,
      category: editCategory,
      content: editContent,
      updated_at: getTimestamp()
    };

    onUpdateDoc(updatedDoc);

    const updatedRelations = { ...relationsMap };
    const currentMeta = getDocMetadata(activeDoc.id);
    updatedRelations[activeDoc.id] = {
      ...currentMeta,
      owner_id: editOwnerId,
      risk_level: editRiskLevel,
      compliance_category: editComplianceCat,
      tags: editTagsString.split(',').map(s => s.trim()).filter(Boolean)
    };
    saveRelationsMap(updatedRelations);

    setIsEditing(false);
  };

  // Update Status
  const handleStatusChange = (status: DocumentRelationMetadata['status']) => {
    if (!activeDoc) return;
    if ((activeRbacRole === 'member' || activeRbacRole === 'viewer') && status === 'approved') {
      alert("RBAC Authorization Required: Active role lacks authority to approve compliance assets. Switch role to Admin or Manager above.");
      return;
    }

    const updated = { ...relationsMap };
    const meta = getDocMetadata(activeDoc.id);
    const prevStatus = meta.status;
    
    updated[activeDoc.id] = {
      ...meta,
      status,
      revision_history: [
        {
          id: getUniqueId('rev-trans'),
          version: `G-${status.toUpperCase()}`,
          date: getTimestamp(),
          author: currentMember?.name || 'Systems Controller',
          description: `Governance transition: Shifted certification status from ${prevStatus.toUpperCase()} to ${status.toUpperCase()}.`,
          approved_by: status === 'approved' ? (currentMember?.name || 'Authorized Lead') : undefined
        },
        ...meta.revision_history
      ]
    };

    saveRelationsMap(updated);
  };

  // Connect client, projects and tasks
  const handleAddRelationship = () => {
    if (!activeDoc || !selectedRelationId) return;
    if (activeRbacRole === 'viewer') {
      alert("Unauthorized operational state: viewers are restricted from linking assets.");
      return;
    }

    const updated = { ...relationsMap };
    const meta = getDocMetadata(activeDoc.id);

    const linkedProjs = [...meta.linked_project_ids];
    const linkedTasks = [...meta.linked_task_ids];
    const linkedClients = [...meta.linked_client_ids];

    if (relationTargetType === 'project') {
      if (!linkedProjs.includes(selectedRelationId)) {
        linkedProjs.push(selectedRelationId);
      }
    } else if (relationTargetType === 'task') {
      if (!linkedTasks.includes(selectedRelationId)) {
        linkedTasks.push(selectedRelationId);
      }
    } else if (relationTargetType === 'client') {
      if (!linkedClients.includes(selectedRelationId)) {
        linkedClients.push(selectedRelationId);
      }
    }

    const targetName = relationTargetType === 'project'
      ? (projects.find(p => p.id === selectedRelationId)?.name || 'Project')
      : relationTargetType === 'task'
      ? (tasks.find(t => t.id === selectedRelationId)?.title || 'Task')
      : (clients.find(c => c.id === selectedRelationId)?.name || 'Client');

    updated[activeDoc.id] = {
      ...meta,
      linked_project_ids: linkedProjs,
      linked_task_ids: linkedTasks,
      linked_client_ids: linkedClients,
      revision_history: [
        {
          id: getUniqueId('rev-link'),
          version: 'REL-SYNC',
          date: getTimestamp(),
          author: currentMember?.name || 'Systems Operator',
          description: `Linked operational reference asset: mapped to ${relationTargetType.toUpperCase()} "${targetName}".`
        },
        ...meta.revision_history
      ]
    };

    saveRelationsMap(updated);
    setSelectedRelationId('');
  };

  // Unlink projects, tasks, or clients
  const handleRemoveRelationship = (type: 'project' | 'task' | 'client', targetId: string) => {
    if (!activeDoc) return;
    if (activeRbacRole === 'viewer') return;

    const updated = { ...relationsMap };
    const meta = getDocMetadata(activeDoc.id);

    const linkedProjs = meta.linked_project_ids.filter(id => id !== targetId);
    const linkedTasks = meta.linked_task_ids.filter(id => id !== targetId);
    const linkedClients = meta.linked_client_ids.filter(id => id !== targetId);

    updated[activeDoc.id] = {
      ...meta,
      linked_project_ids: linkedProjs,
      linked_task_ids: linkedTasks,
      linked_client_ids: linkedClients,
      revision_history: [
        {
          id: getUniqueId('rev-unlink'),
          version: 'REL-CUT',
          date: getTimestamp(),
          author: currentMember?.name || 'Systems Operator',
          description: `Severed relation mapping to ${type.toUpperCase()}: removed linked index ${targetId}.`
        },
        ...meta.revision_history
      ]
    };

    saveRelationsMap(updated);
  };

  // Toggle procedure list item
  const handleToggleCheckmark = (key: string) => {
    if (!activeDoc) return;

    const updated = { ...relationsMap };
    const meta = getDocMetadata(activeDoc.id);
    const checkmarks = { ...meta.procedural_checkmarks };
    checkmarks[key] = !checkmarks[key];

    updated[activeDoc.id] = {
      ...meta,
      procedural_checkmarks: checkmarks
    };

    saveRelationsMap(updated);
  };

  // Sign chronological operational revision comments
  const handleAddAuditLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc || !auditComment.trim()) return;

    const updated = { ...relationsMap };
    const meta = getDocMetadata(activeDoc.id);

    updated[activeDoc.id] = {
      ...meta,
      stale_status: 'fresh',
      revision_history: [
        {
          id: getUniqueId('audit-log'),
          version: auditVersion || '1.1',
          date: getTimestamp(),
          author: currentMember?.name || 'Certified Compliance Lead',
          description: auditComment
        },
        ...meta.revision_history
      ]
    };

    saveRelationsMap(updated);
    setAuditComment('');
    setAuditVersion('1.1');
  };

  // Run AI analysis
  const handleAIAnalysis = async (type: 'summary' | 'risk' | 'checklists' | 'impact') => {
    if (!activeDoc) return;
    setAiAnalysisType(type);
    setIsAiLoading(true);
    setAiReport('');

    const meta = getDocMetadata(activeDoc.id);
    const projs = meta.linked_project_ids.map(id => projects.find(p => p.id === id)?.name).filter(Boolean).join(', ') || 'N/A';
    const clis = meta.linked_client_ids.map(id => clients.find(c => c.id === id)?.name).filter(Boolean).join(', ') || 'N/A';

    let promptText = '';
    switch (type) {
      case 'risk':
        promptText = `Evaluate standard operational risks, corporate liability risks, and compliance gaps for this procedure. 
        Document risk category: ${meta.compliance_category} with Risk Rating: ${meta.risk_level} 
        Linked Projects: ${projs}. Linked Accounts: ${clis}. 
        Provide concrete corrective feedback. Contents:\n\n${activeDoc.content}`;
        break;
      case 'checklists':
        promptText = `Extract exact executable checklist items from this operating document. Mark which action parameters must be logged, and which roles are responsible: 
        Category: ${activeDoc.category}. Document:\n\n${activeDoc.content}`;
        break;
      case 'impact':
        promptText = `Perform operational systems impact assessment if this protocol is updated. Review relations:
        Workspace Client Targets: ${clis}. Projects Affected: ${projs}.
        Define cross-functional systems affected, training overhead, and downstream SLA penalties. Text:\n\n${activeDoc.content}`;
        break;
      default:
        promptText = `Provide high density executive summary of this corporate protocol. Focusing on core SLA criteria, positive thresholds, and cleanroom guidelines. Procedural document:\n\n${activeDoc.content}`;
        break;
    }

    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask-advisor',
          payload: {
            prompt: promptText,
            context: {
              documentTitle: activeDoc.title,
              category: activeDoc.category,
              complianceCategory: meta.compliance_category
            }
          }
        })
      });

      const data = await res.json();
      if (data.text) {
        setAiReport(data.text);
      } else {
        setAiReport("Compliance API returned empty content. Please re-trigger.");
      }
    } catch (e) {
      console.error(e);
      setAiReport("Failed to sync client-server advisory container. Verify GEMINI_API_KEY settings in Cloud Runtime environments.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const initialCategoryDropdown = [
    'Operational SOPs',
    'Compliance & Regulatory Specifications',
    'Technical References & Specs',
    'Workflow Playbooks & Manuals',
    'Meeting Intelligence Registers'
  ];

  const relationDropdownOptions = React.useMemo(() => {
    if (relationTargetType === 'project') {
      return projects.map(p => ({ id: p.id, label: `Proj: ${p.name}` }));
    } else if (relationTargetType === 'task') {
      return tasks.map(t => ({ id: t.id, label: `Task: ${t.title}` }));
    } else {
      return clients.map(c => ({ id: c.id, label: `Client: ${c.name}` }));
    }
  }, [relationTargetType, projects, tasks, clients]);

  const activeDocMeta = activeDoc ? getDocMetadata(activeDoc.id) : null;

  return (
    <div id="enterprise-knowledge-hub" className="space-y-6">
      
      {/* ==================================================
          SECTION 1 — KNOWLEDGE COMMAND HEADER
          ================================================== */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-widest font-mono">
              <span>Business Operating System</span>
              <ChevronRight className="h-3 w-3 text-slate-500" />
              <span className="text-emerald-400">Memory &amp; Intelligence Hub</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2.5">
              <BookOpen className="h-6 w-6 text-indigo-400 shrink-0" />
              Knowledge Operating System <span className="text-xs bg-indigo-500/25 text-indigo-300 px-2 py-0.5 rounded font-mono border border-indigo-500/30">v3.5 Enterprise</span>
            </h1>
          </div>

          {/* Active Person Role Switch to demonstrate robust RBAC */}
          <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 rounded-lg p-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase px-2 font-mono">RBAC PERSONA:</span>
            <select 
              className="bg-slate-950 text-emerald-400 border-none font-bold text-xs rounded px-2.5 py-1 focus:ring-1 focus:ring-emerald-500 outline-none"
              value={activeRbacRole}
              onChange={(e) => setActiveRbacRole(e.target.value as any)}
            >
              <option value="owner">👑 Owner Privilege</option>
              <option value="admin">🔒 Corporate Admin</option>
              <option value="manager">🛡️ PMO Manager</option>
              <option value="member">⚙️ Contributor</option>
              <option value="viewer">👁️ Guest Auditor</option>
            </select>
          </div>
        </div>

        {/* Action button bar */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-1">
          <button
            onClick={() => triggerDraftWorkflow('Operational SOPs')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow transition"
          >
            <Plus className="h-3.5 w-3.5" /> Draft SOP
          </button>
          <button
            onClick={() => triggerDraftWorkflow('Workflow Playbook')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700 transition"
          >
            <PlusCircle className="h-3.5 w-3.5 text-indigo-400" /> Create Playbook
          </button>
          <button
            onClick={() => triggerDraftWorkflow('Compliance Specification')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700 transition"
          >
            <Scale className="h-3.5 w-3.5 text-amber-400" /> Upload Compliance Spec
          </button>
          <button
            onClick={() => { 
              const element = document.getElementById("relational-links-target");
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700 transition"
          >
            <Link2 className="h-3.5 w-3.5 text-emerald-400" /> Link Workspace SLA
          </button>
          <button
            onClick={() => handleAIAnalysis('summary')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/35 hover:bg-emerald-600/50 text-emerald-200 text-xs font-bold rounded-lg border border-emerald-500/30 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" /> AI Compliance Summarizer
          </button>
          <button
            onClick={() => handleStatusChange('in_review')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600/30 hover:bg-amber-600/40 text-amber-100 text-xs font-bold rounded-lg border border-amber-500/30 ml-auto transition"
          >
            <Clock className="h-3.5 w-3.5 text-amber-400" /> Trigger Review Status
          </button>
        </div>
      </div>

      {/* ==================================================
          SECTION 2 — KNOWLEDGE INTELLIGENCE STRIP
          ================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-8 gap-4">
        
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active SOPs</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">{stats.approved}</span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-1 py-0.5 rounded font-mono">PUBLISHED</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Compliance Audit</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">{stats.complianceCoverage}%</span>
            <span className="text-[10px] text-indigo-600 font-semibold font-mono">VERIFIED</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Stale Risk Warning</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">{stats.staleRiskPercent}%</span>
            <span className={cn("text-[10px] font-bold font-mono", stats.staleCount > 0 ? "text-rose-500" : "text-slate-400")}>
              {stats.staleCount} EXPIRED
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Under PMO Evaluation</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">{stats.inReview}</span>
            <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-1 py-0.5 rounded font-mono">IN_REVIEW</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Relational Core Links</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-indigo-600">{stats.linksCount}</span>
            <span className="text-[9px] text-slate-500 font-mono">MAPPED</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">High Threat Limits</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-red-850">{stats.highRiskCount}</span>
            <span className="text-[9px] bg-red-50 text-red-800 px-1 py-0.5 font-bold rounded uppercase tracking-wider font-mono">HIGH RISK</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AI summary rate</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">{stats.aiCoveragePercent}%</span>
            <span className="text-[10px] text-emerald-600 font-bold font-mono">READY</span>
          </div>
        </div>

        <div className="bg-indigo-50 border border-indigo-150 rounded-xl p-3 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">Governance Score</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-indigo-900">{stats.governanceScore}<span className="text-xs text-indigo-400">/100</span></span>
            <span className="text-[9px] bg-indigo-100 text-indigo-800 font-mono px-1 py-0.5 rounded font-bold">HEALTHY</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ==================================================
            SECTION 3 — KNOWLEDGE NAVIGATION PANEL (Span 4)
            ================================================== */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-3xs space-y-3">
            
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                Relational Registry Index
              </span>
              <button 
                onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
                className="text-slate-400 hover:text-indigo-600 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 focus:outline-none"
              >
                <SlidersHorizontal className="h-3 w-3" />
                {isAdvancedFiltersOpen ? 'Hide Filters' : 'Filter Index'}
              </button>
            </div>

            {/* Keyword Search Experience */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                id="search-knowledge-standards"
                type="text"
                placeholder="Search procedures, categories, tags..."
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 pl-9 pr-3 rounded-lg focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filter Panels */}
            {isAdvancedFiltersOpen && (
              <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <label className="font-bold text-slate-400 block mb-1">COMPLIANCE CLASS</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] focus:outline-none"
                      value={selectedComplianceFilter}
                      onChange={(e) => setSelectedComplianceFilter(e.target.value)}
                    >
                      <option value="all">Show All</option>
                      <option value="Regulatory">Regulatory Only</option>
                      <option value="Safety">Safety Only</option>
                      <option value="Financial & Tax">Financial &amp; Tax</option>
                      <option value="Corporate Policy">Corporate Policy Only</option>
                      <option value="Operational SLA">Operational SLA Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-400 block mb-1">GOVERNANCE STATE</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] focus:outline-none"
                      value={selectedStatusFilter}
                      onChange={(e) => setSelectedStatusFilter(e.target.value)}
                    >
                      <option value="all">Show All States</option>
                      <option value="draft">Draft Protocol</option>
                      <option value="in_review">In Review Process</option>
                      <option value="approved">Approved &amp; Verified</option>
                      <option value="deprecated">Deprecated Standard</option>
                      <option value="archived">Archived Memory</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-400 block mb-1">OPERATIONAL RISK LEVEL</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] focus:outline-none"
                      value={selectedRiskFilter}
                      onChange={(e) => setSelectedRiskFilter(e.target.value)}
                    >
                      <option value="all">Show All Risks</option>
                      <option value="low">Low Risk Level</option>
                      <option value="medium">Medium Risk Level</option>
                      <option value="high">High Technical Risk</option>
                      <option value="critical">Critical Compliance Boundary</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-400 block mb-1">CLASSIFICATION GROUP</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] focus:outline-none"
                      value={selectedCategoryFilter}
                      onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                    >
                      <option value="all">Show All Categories</option>
                      <option value="Standard">Standard Guidelines</option>
                      <option value="SOP">SOP Systems</option>
                      <option value="Operational">Operational Manuals</option>
                      <option value="Compliance">Compliance Frameworks</option>
                      <option value="Technical">Technical Specifications</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-50 pt-2 text-[10px]">
                  <span className="font-bold text-slate-400">SORT PROTOCOL BY:</span>
                  <div className="flex gap-1.5 font-bold">
                    <button 
                      onClick={() => setSortBy('updated')}
                      className={cn("px-2 py-0.5 rounded focus:outline-none", sortBy === 'updated' ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-55")}
                    >
                      Recent
                    </button>
                    <button 
                      onClick={() => setSortBy('title')}
                      className={cn("px-2 py-0.5 rounded focus:outline-none", sortBy === 'title' ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-55")}
                    >
                      A-Z Title
                    </button>
                    <button 
                      onClick={() => setSortBy('freshness')}
                      className={cn("px-2 py-0.5 rounded focus:outline-none", sortBy === 'freshness' ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-55")}
                    >
                      Freshness
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Nested Structural Categories Index list */}
            <div className="space-y-1 max-h-[500px] overflow-y-auto pr-1">
              {filteredAndSortedDocs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-sans text-xs">
                  ⚠️ No enterprise standards found matching active filters.
                </div>
              ) : (
                filteredAndSortedDocs.map(doc => {
                  const meta = getDocMetadata(doc.id);
                  const approvalState = meta.status;
                  const riskLvl = meta.risk_level;
                  const isStale = meta.stale_status !== 'fresh';
                  const relationsCount = (meta.linked_project_ids?.length || 0) + (meta.linked_task_ids?.length || 0);

                  return (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setActiveDocStateId(doc.id);
                        setIsEditing(false);
                        setAiReport('');
                      }}
                      className={cn(
                        "w-full text-left p-3 rounded-lg border transition duration-150 flex flex-col gap-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500",
                        activeDoc?.id === doc.id
                          ? "bg-indigo-50/80 border-indigo-200 text-indigo-950 shadow-3xs"
                          : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
                      )}
                    >
                      <div className="flex items-center justify-between w-full min-w-0">
                        <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-slate-400">
                          {doc.category}
                        </span>
                        
                        <span className={cn(
                          "text-[8px] font-black px-1.5 py-0.5 rounded font-mono uppercase tracking-widest",
                          approvalState === 'approved' ? "bg-emerald-100 text-emerald-800 border border-emerald-200" :
                          approvalState === 'in_review' ? "bg-amber-100 text-amber-700 border border-amber-200" :
                          approvalState === 'draft' ? "bg-slate-100 text-slate-605 border border-slate-200" :
                          "bg-rose-100 text-rose-800 border border-rose-200"
                        )}>
                          {approvalState}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold leading-tight leading-relaxed text-slate-800 focus-within:text-indigo-600">
                          {doc.title}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-1 text-[9px] text-slate-400 font-mono border-t border-slate-100/60 pt-1.5 w-full">
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={cn(
                            "inline-flex items-center h-1.5 w-1.5 rounded-full",
                            riskLvl === 'critical' || riskLvl === 'high' ? "bg-rose-500" :
                            riskLvl === 'medium' ? "bg-amber-500" : "bg-emerald-500"
                          )}/>
                          <span>Risk: {riskLvl.toUpperCase()}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-0.5" title="Connected projects and checkpoints">
                            <Layers className="h-2.5 w-2.5" />
                            {relationsCount}
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Sparkles className="h-2.5 w-2.5 text-emerald-500" />
                            AI
                          </span>
                          <span className={cn(
                            "px-1 rounded text-[8px] font-bold",
                            isStale ? "bg-rose-50 text-rose-700 border border-rose-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          )}>
                            {isStale ? 'STALE' : 'FRESH'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-3.5 space-y-2 text-xs">
            <h4 className="font-bold text-amber-950 flex items-center gap-1">
              <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
              SOP Alignment Advisory
            </h4>
            <p className="text-[11px] leading-relaxed text-amber-900 font-sans">
              Changing or deprecating safety and compliance guidelines triggers notification broadcasts to all workspace assignees of active connected projects instantly.
            </p>
          </div>
        </div>

        {/* ==================================================
            SECTION 4 — MAIN KNOWLEDGE WORKSPACE (Span 8)
            ================================================== */}
        <div className="lg:col-span-8 space-y-6">
          {activeDoc && activeDocMeta ? (
            <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              
              {/* Document metadata bar */}
              <div className="bg-slate-50 border-b border-slate-100 p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold font-mono tracking-wider uppercase text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                        SOP GROUP: {activeDoc.category}
                      </span>
                      <span className={cn(
                        "text-[9px] font-bold font-mono uppercase px-2 py-0.5 rounded-full",
                        activeDocMeta.risk_level === 'critical' ? "bg-rose-100 text-rose-800" :
                        activeDocMeta.risk_level === 'high' ? "bg-rose-50 text-red-700" :
                        activeDocMeta.risk_level === 'medium' ? "bg-amber-50 text-amber-800" :
                        "bg-emerald-50 text-emerald-800"
                      )}>
                        {activeDocMeta.risk_level} Risk rating
                      </span>
                    </div>
                    <h2 className="text-lg font-black text-slate-800 tracking-tight leading-snug">
                      {activeDoc.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={handleStartEditing}
                      disabled={activeRbacRole === 'viewer'}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold transition hover:text-slate-900 disabled:opacity-50 focus:outline-none"
                      title="Edit documentation parameters"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Do you wish to deprecate compliance asset "${activeDoc.title}"?`)) {
                          onDeleteDoc(activeDoc.id);
                          const remaining = docs.filter(d => d.id !== activeDoc.id);
                          setActiveDocStateId(remaining[0]?.id || null);
                        }
                      }}
                      disabled={activeRbacRole !== 'owner' && activeRbacRole !== 'admin'}
                      className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg border border-transparent hover:border-rose-200 transition text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 focus:outline-none"
                      title="Requires Admin / Owner permissions"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Deprecate
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-slate-400 font-mono border-t border-slate-100 py-2 mt-2">
                  <div className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>Lead Authority: </span>
                    <span className="text-slate-600 font-sans font-bold">
                      {members.find(m => m.id === activeDocMeta.owner_id)?.name || activeDoc.created_by_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Freshness Check: </span>
                    <span className={cn(
                      "font-bold",
                      activeDocMeta.stale_status === 'fresh' ? "text-emerald-600" : "text-rose-500 font-black"
                    )}>
                      {activeDocMeta.stale_status === 'fresh' ? 'VERIFIED ALIGNED (100%)' : 'OUTDATED RISK (CRITICAL)'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Scale className="h-3.5 w-3.5" />
                    <span>Compliance Sector: </span>
                    <span className="text-slate-600 font-sans font-bold">{activeDocMeta.compliance_category}</span>
                  </div>
                </div>

                {/* Status governance bar */}
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">GOVERNANCE PIPELINE STAGE:</span>
                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md p-1">
                    {(['draft', 'in_review', 'approved', 'deprecated', 'archived'] as const).map(st => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(st)}
                        className={cn(
                          "text-[9px] font-bold uppercase py-0.5 px-2 rounded tracking-wider transition focus:outline-none",
                          activeDocMeta.status === st
                            ? st === 'approved' ? "bg-emerald-600 text-white shadow-3xs" :
                              st === 'in_review' ? "bg-amber-500 text-white shadow-3xs" :
                              st === 'deprecated' ? "bg-rose-600 text-white shadow-3xs" :
                              "bg-slate-700 text-white shadow-3xs"
                            : "text-slate-500 hover:bg-slate-50"
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Text, instructions & workflow editing */}
              <div className="p-6 space-y-6">

                {isEditing ? (
                  <div className="space-y-4 border border-indigo-100 p-4 rounded-xl bg-indigo-50/15">
                    <div className="flex items-center justify-between border-b pb-1">
                      <h4 className="text-xs font-bold text-slate-800 font-sans">Advanced Editing Workspace Parameters</h4>
                      <span className="text-[10px] text-indigo-600 font-bold font-mono">RBAC VALIDATED</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 block uppercase mb-1">Standard Title</label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-250 text-slate-808 text-xs py-2 px-3 rounded-lg font-bold"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="text-[10px] font-black text-slate-400 block uppercase mb-1">Taxonomic Category Group</label>
                        <select
                          className="w-full bg-white border border-slate-250 text-slate-808 text-xs py-2 px-3 rounded-lg"
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                        >
                          {initialCategoryDropdown.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-400 block uppercase mb-1">Owner Authority</label>
                        <select
                          className="w-full bg-white border border-slate-250 text-slate-808 text-xs py-2 px-3 rounded-lg"
                          value={editOwnerId}
                          onChange={(e) => setEditOwnerId(e.target.value)}
                        >
                          {members.map(m => (
                            <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-400 block uppercase mb-1">Compliance Boundary Type</label>
                        <select
                          className="w-full bg-white border border-slate-250 text-slate-808 text-xs py-2 px-3 rounded-lg font-semibold"
                          value={editComplianceCat}
                          onChange={(e) => setEditComplianceCat(e.target.value as any)}
                        >
                          <option value="Regulatory">Regulatory Compliance Specification</option>
                          <option value="Safety">Safety &amp; Health Regulation</option>
                          <option value="Financial & Tax">Financial &amp; Corporate Tax Audits</option>
                          <option value="Corporate Policy">Corporate Operational Policy</option>
                          <option value="Operational SLA">Standard Operational SLA</option>
                          <option value="N/A">General Manual Reference</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-400 block uppercase mb-1">Compliance Risk Rating</label>
                        <select
                          className="w-full bg-white border border-slate-250 text-slate-808 text-xs py-2 px-3 rounded-lg font-mono font-bold"
                          value={editRiskLevel}
                          onChange={(e) => setEditRiskLevel(e.target.value as any)}
                        >
                          <option value="low">Low Impact Level</option>
                          <option value="medium">Medium Standard Threshold</option>
                          <option value="high">High System Danger</option>
                          <option value="critical">Critical SLA Breach Risk</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-400 block uppercase mb-1">Taxonomy Identifier Tags (Comma Separated)</label>
                        <input
                          type="text"
                          placeholder="e.g. cleanroom, ISO, scaffolding"
                          className="w-full bg-white border border-slate-200 text-slate-808 text-xs py-2 px-3 rounded-lg font-mono"
                          value={editTagsString}
                          onChange={(e) => setEditTagsString(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-slate-400 block uppercase mb-1">Procedural Specifications Markdown Description</label>
                      <textarea
                        rows={12}
                        className="w-full bg-white border border-slate-200 text-slate-808 text-xs py-2 px-3 rounded-lg font-mono leading-relaxed"
                        value={editContent}
                        onChange={(e) => setNewContent(e.target.value)}
                      />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 border border-slate-205 rounded-lg text-xs font-semibold text-slate-650 hover:bg-slate-50 focus:outline-none"
                      >
                        Abandon Revisions
                      </button>
                      <button
                        onClick={handleSaveEdit}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm focus:outline-none"
                      >
                        Publish Parameters &amp; Record Log
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    
                    {activeDocMeta.status !== 'approved' && (
                      <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs flex gap-3 text-rose-900 leading-relaxed font-sans animate-pulse">
                        <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
                        <div>
                          <p className="font-bold">DRAFT EXPOSURE RISK BOUNDARY</p>
                          <p className="mt-0.5 text-rose-850">
                            This document is currently in <strong className="uppercase">{activeDocMeta.status}</strong> state. Operators must not apply these thresholds to client deliverables or project execution until approved by a PMO or Compliance Supervisor.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3 font-mono">OPERATIONAL INSTRUCTIONS STANDARD</span>
                      
                      <div className="prose prose-sm max-w-none text-slate-800 font-sans leading-relaxed whitespace-pre-wrap select-text">
                        {activeDoc.content}
                      </div>
                    </div>

                    {/* INTERACTIVE PROCEDURAL EXECUTABLE CHECKMARKS */}
                    {Object.keys(activeDocMeta.procedural_checkmarks || {}).length > 0 && (
                      <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/30">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5 font-mono">
                          Live Executable Playbook Checkmarks
                        </span>
                        
                        <div className="space-y-2">
                          {Object.entries(activeDocMeta.procedural_checkmarks).map(([key, checked]) => (
                            <label
                              key={key}
                              className={cn(
                                "flex items-center gap-3 p-3 rounded-lg border text-xs font-semibold cursor-pointer transition",
                                checked 
                                  ? "bg-indigo-50/40 border-indigo-200 text-indigo-950" 
                                  : "bg-white border-slate-150 hover:bg-slate-50 text-slate-700"
                              )}
                            >
                              <input 
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleToggleCheckmark(key)}
                                className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                              />
                              <span className={checked ? 'line-through text-slate-400 font-normal' : ''}>{key}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}

                {/* ==================================================
                    SUB-SECTION B: RELATIONAL KNOWLEDGE LINKS MAPPING
                    ================================================== */}
                <div id="relational-links-target" className="border-t border-slate-100 pt-6 space-y-4">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-sm font-sans flex items-center gap-2">
                      <Layers className="h-4 w-4 text-indigo-500 shrink-0" />
                      Relational Work System Integration
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Establish direct mapping between SOP compliance rules ↔ CRM Customers, Projects, and Active Tasks.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    {/* Linked Projects */}
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/20">
                      <div className="flex items-center justify-between border-b pb-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Linked Projects</span>
                        <span className="text-[9px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.2 rounded font-bold">
                          {activeDocMeta.linked_project_ids?.length || 0}
                        </span>
                      </div>
                      
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                        {!activeDocMeta.linked_project_ids?.length ? (
                          <span className="text-[100px] text-slate-400 font-sans p-2 block italic text-center text-[10px]">No mapped project anchors.</span>
                        ) : (
                          activeDocMeta.linked_project_ids.map(id => {
                            const pObj = projects.find(p => p.id === id);
                            return (
                              <div key={id} className="bg-white border border-slate-200 rounded p-2 flex items-center justify-between text-[11px] font-semibold text-slate-700">
                                <span className="truncate pr-2">{pObj?.name || 'Unknown Project'}</span>
                                <button 
                                  onClick={() => handleRemoveRelationship('project', id)}
                                  disabled={activeRbacRole === 'viewer'}
                                  className="text-slate-400 hover:text-red-500 shrink-0 focus:outline-none"
                                >
                                  <Unlink2 className="h-3 w-3" />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Linked Tasks */}
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/20">
                      <div className="flex items-center justify-between border-b pb-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono font-bold">Governed Task Actions</span>
                        <span className="text-[9px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.2 rounded font-bold">
                          {activeDocMeta.linked_task_ids?.length || 0}
                        </span>
                      </div>
                      
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                        {!activeDocMeta.linked_task_ids?.length ? (
                          <span className="text-[10px] text-slate-400 font-sans p-2 block italic text-center">No dependent task scopes mapped.</span>
                        ) : (
                          activeDocMeta.linked_task_ids.map(id => {
                            const tObj = tasks.find(t => t.id === id);
                            return (
                              <div key={id} className="bg-white border border-slate-200 rounded p-2 flex items-center justify-between text-[11px] font-semibold text-slate-700">
                                <span className="truncate pr-2">{tObj?.title || 'Unknown Checklist'}</span>
                                <button 
                                  onClick={() => handleRemoveRelationship('task', id)}
                                  disabled={activeRbacRole === 'viewer'}
                                  className="text-slate-400 hover:text-red-500 shrink-0 focus:outline-none"
                                >
                                  <Unlink2 className="h-3 w-3" />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Linked Clients */}
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/20">
                      <div className="flex items-center justify-between border-b pb-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono font-bold">Bound Client SLA</span>
                        <span className="text-[9px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.2 rounded font-bold">
                          {activeDocMeta.linked_client_ids?.length || 0}
                        </span>
                      </div>
                      
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                        {!activeDocMeta.linked_client_ids?.length ? (
                          <span className="text-[10px] text-slate-400 font-sans p-2 block italic text-center">No accounts designated under SOP rules.</span>
                        ) : (
                          activeDocMeta.linked_client_ids.map(id => {
                            const cObj = clients.find(c => c.id === id);
                            return (
                              <div key={id} className="bg-white border border-slate-200 rounded p-2 flex items-center justify-between text-[11px] font-semibold text-slate-700">
                                <span className="truncate pr-2">{cObj?.name || 'Unknown Client'}</span>
                                <button 
                                  onClick={() => handleRemoveRelationship('client', id)}
                                  disabled={activeRbacRole === 'viewer'}
                                  className="text-slate-400 hover:text-red-500 shrink-0 focus:outline-none"
                                >
                                  <Unlink2 className="h-3 w-3" />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-extrabold text-slate-650 uppercase tracking-wider text-[10px] font-mono">Attach Relationship Mapper:</span>
                      
                      <div className="flex items-center bg-white border rounded shadow-3xs p-0.5">
                        <button
                          onClick={() => { setRelationTargetType('project'); setSelectedRelationId(''); }}
                          className={cn("px-2.5 py-1 text-[10px] font-bold rounded uppercase tracking-wider focus:outline-none", relationTargetType === 'project' ? "bg-indigo-600 text-white" : "text-slate-600")}
                        >
                          Project
                        </button>
                        <button
                          onClick={() => { setRelationTargetType('task'); setSelectedRelationId(''); }}
                          className={cn("px-2.5 py-1 text-[10px] font-bold rounded uppercase tracking-wider focus:outline-none", relationTargetType === 'task' ? "bg-indigo-600 text-white" : "text-slate-600")}
                        >
                          Task
                        </button>
                        <button
                          onClick={() => { setRelationTargetType('client'); setSelectedRelationId(''); }}
                          className={cn("px-2.5 py-1 text-[10px] font-bold rounded uppercase tracking-wider focus:outline-none", relationTargetType === 'client' ? "bg-indigo-600 text-white" : "text-slate-600")}
                        >
                          Client
                        </button>
                      </div>

                      <select
                        className="bg-white border border-slate-200 text-[11px] rounded p-1.5 font-bold focus:ring-1 focus:ring-indigo-500 outline-none w-[180px] md:w-[220px]"
                        value={selectedRelationId}
                        onChange={(e) => setSelectedRelationId(e.target.value)}
                      >
                        <option value="">-- Choose target {relationTargetType} --</option>
                        {relationDropdownOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={handleAddRelationship}
                      disabled={!selectedRelationId || activeRbacRole === 'viewer'}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-indigo-600 text-white rounded-lg font-bold text-[11px] truncate shadow-3xs transition disabled:opacity-40 focus:outline-none"
                    >
                      Establish Map Connection
                    </button>
                  </div>
                </div>

                {/* ==================================================
                    SUB-SECTION C: OPERATIONAL IMPACT PANEL
                    ================================================== */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-6">
                  
                  <div className="space-y-3">
                    <h4 className="font-extrabold text-slate-850 text-xs uppercase tracking-wider font-mono">
                      Active SLA Affected Areas
                    </h4>
                    
                    <div className="space-y-2 text-[11px] leading-relaxed">
                      <div className="flex justify-between items-center border-b pb-1.5 text-slate-600">
                        <span>Workflow Criticality Grade:</span>
                        <span className="font-bold text-slate-800 uppercase text-[10px]">
                          {activeDocMeta.risk_level === 'critical' ? '⚡ Grade-A Mission Critical' :
                           activeDocMeta.risk_level === 'high' ? '🛑 Heavy Regulation Audit Spec' :
                           '⚙️ Operational Team Procedural'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-b pb-1.5 text-slate-600">
                        <span>Systems Recalculation Threshold:</span>
                        <span className="font-bold text-indigo-600 font-mono">
                          90 Days Expiration Notice
                        </span>
                      </div>
                      <div className="flex justify-between items-center pb-1 text-slate-600">
                        <span>Compliance Penalty Weight:</span>
                        <span className="font-bold text-slate-800">
                          {activeDocMeta.risk_level === 'critical' ? '$25K+ Infringement Breach Cap' :
                           activeDocMeta.risk_level === 'high' ? '$10K SLA Variance Penalty' :
                           'SLA variance documentation tracking'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs leading-relaxed">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span className="font-extrabold text-slate-700">Dynamic Risk Propagation Audit</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      When this system updates, connected projects are marked &quot;attention_required&quot; inside the Project Operations Hub, causing SLA managers to verify aligned buffers instantly.
                    </p>
                  </div>

                </div>

                {/* ==================================================
                    SUB-SECTION D: VERSION + APPROVAL HISTORY
                    ================================================== */}
                <div className="border-t border-slate-100 pt-6 space-y-4">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-sm font-sans flex items-center gap-2">
                      <History className="h-4 w-4 text-indigo-500" />
                      Compliance Audit &amp; Version Ledger
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Chronological log of standards edits, validation signatures, and corporate SOP review cycles.
                    </p>
                  </div>

                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {activeDocMeta.revision_history?.map(rev => (
                      <div key={rev.id} className="border border-slate-100 bg-slate-50/20 p-3 rounded-lg text-xs flex justify-between gap-4 font-sans leading-relaxed">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] bg-slate-800 text-slate-200 font-mono px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                              Ver: {rev.version}
                            </span>
                            <span className="font-extrabold text-slate-700">{rev.description}</span>
                          </div>
                          
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                            <span>Logged By: <strong className="text-slate-600 font-sans">{rev.author}</strong></span>
                            <span>•</span>
                            <span>Registered: {rev.date}</span>
                          </div>
                        </div>

                        {rev.approved_by && (
                          <div className="flex flex-col items-center justify-center shrink-0 border-l border-slate-200 pl-4">
                            <span className="text-emerald-700 bg-emerald-50 border border-emerald-250 text-[8px] font-black px-1.5 py-0.5 rounded font-mono uppercase tracking-widest inline-flex items-center gap-0.5">
                              <CheckCircle className="h-2.5 w-2.5" />
                              VERIFIED
                            </span>
                            <span className="text-[8px] text-slate-400 font-mono mt-1">Approved: {rev.approved_by}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Inline Form to add Version Log */}
                  <form onSubmit={handleAddAuditLog} className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-3">
                    <div className="flex items-center justify-between border-b pb-1">
                      <span className="font-extrabold text-slate-700">Manually Certify SOP Review / Log Audit Revision</span>
                      <span className="text-[10px] text-slate-400 font-mono">SYSTEM AUTHORITY: {activeRbacRole.toUpperCase()}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                      <div className="md:col-span-3">
                        <label className="text-[9px] font-bold text-slate-400 block uppercase mb-1">Audit verification notes / changelog entry</label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-200 rounded p-1.5 block text-xs"
                          placeholder="Provide summary of compliance review changes or standard alignment check..."
                          value={auditComment}
                          onChange={(e) => setAuditComment(e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 block uppercase mb-1">Checkpoint version</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. 1.2"
                            className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs font-mono font-bold"
                            value={auditVersion}
                            onChange={(e) => setAuditVersion(e.target.value)}
                          />
                          <button
                            type="submit"
                            disabled={!auditComment.trim() || activeRbacRole === 'viewer'}
                            className="bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white text-xs px-3.5 py-1.5 rounded-lg font-bold transition shrink-0 inline-flex items-center gap-1 focus:outline-none"
                          >
                            <UserCheck className="h-3.5 w-3.5" /> Sign Log
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-white border border-slate-250 rounded-xl p-12 text-center text-slate-400 text-xs py-32 font-sans shadow-3xs">
              📂 Select standard from directory or draft a procedural guideline inside the command panel.
            </div>
          )}
        </div>

      </div>

      {/* ==================================================
          SECTION 5 — KNOWLEDGE INTELLIGENCE SIDEBAR (RIGHT COLUMN)
          ================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-950 border border-slate-800 rounded-xl p-5 text-slate-100 shadow-md">
        
        {/* Compliance risks warning column */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-white text-sm tracking-tight border-b border-indigo-900 pb-2 flex items-center justify-between font-sans">
            <span>⚠️ EXPIRED STANDARDS ALERT</span>
            <span className="text-[8px] bg-red-950 text-red-200 px-2 py-0.5 rounded font-mono font-black">EXPIRED INTERVALS</span>
          </h3>

          <div className="space-y-3">
            {docs.map(doc => {
              const meta = getDocMetadata(doc.id);
              const isStale = meta.stale_status !== 'fresh';
              if (!isStale) return null;

              return (
                <div key={doc.id} className="bg-red-950/20 border border-red-900/40 rounded-xl p-3 text-xs leading-relaxed">
                  <div className="flex items-center justify-between text-[10px] font-bold text-red-400 mb-1">
                    <span>EXPIRED {meta.compliance_category.toUpperCase()}</span>
                    <span>ATTENTION REQUIRED</span>
                  </div>
                  <p className="font-extrabold text-white text-[11px] truncate">{doc.title}</p>
                  <p className="text-[10px] text-red-200 font-sans mt-0.5">
                    This specification is past recommended 30-day review interval. Check pressure seal parameters or bond liability requirements.
                  </p>
                  <button 
                    onClick={() => {
                      setActiveDocStateId(doc.id);
                      setIsEditing(false);
                      const element = document.getElementById("enterprise-knowledge-hub");
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-[10px] font-extrabold text-indigo-400 hover:text-indigo-350 flex items-center gap-0.5 mt-2 transition focus:outline-none"
                  >
                    Investigate Standard <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
            
            {docs.every(d => getDocMetadata(d.id).stale_status === 'fresh') && (
              <p className="text-slate-400 font-sans text-xs italic p-4">
                💚 All active workspace documentation conforms to corporate PMO fresh intervals. Zero alerts registered.
              </p>
            )}
          </div>
        </div>

        {/* Knowledge dependency radar */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-white text-sm tracking-tight border-b border-indigo-900 pb-2 flex items-center justify-between font-sans">
            <span>🛰️ COMPLIANCE AUDIT BOUNDARY</span>
            <span className="text-[8px] bg-amber-900 text-amber-100 px-2 py-0.5 rounded font-mono font-black">SLA THREAT LIMIT</span>
          </h3>

          <div className="space-y-3 text-xs leading-relaxed">
            {activeDoc && activeDocMeta ? (
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-4.5 space-y-3">
                <div className="flex justify-between items-center text-[10px] font-bold text-indigo-400 font-mono">
                  <span>ACTIVE DOCUMENT</span>
                  <span>DEPENDENCY COUNT: {(activeDocMeta.linked_project_ids?.length || 0) + (activeDocMeta.linked_client_ids?.length || 0)}</span>
                </div>
                <p className="font-black text-white text-[11px] truncate leading-tight">{activeDoc.title}</p>
                
                <p className="text-[10px] text-slate-400 font-sans">
                  SLA review targets {activeDocMeta.compliance_category} for following resources:
                </p>

                <div className="space-y-1.5 text-[10px] font-mono">
                  {activeDocMeta.linked_project_ids.map(pId => (
                    <div key={pId} className="bg-slate-950 p-1.5 rounded px-2.5 flex items-center justify-between text-slate-350">
                      <span>PROJECT INDEX</span>
                      <span className="text-white font-bold max-w-[140px] truncate">{projects.find(p => p.id === pId)?.name}</span>
                    </div>
                  ))}
                  {activeDocMeta.linked_client_ids.map(cId => (
                    <div key={cId} className="bg-slate-950 p-1.5 rounded px-2.5 flex items-center justify-between text-slate-350">
                      <span>CRM CLIENT</span>
                      <span className="text-white font-bold max-w-[140px] truncate">{clients.find(c => c.id === cId)?.name}</span>
                    </div>
                  ))}
                  {(!activeDocMeta.linked_project_ids.length && !activeDocMeta.linked_client_ids.length) && (
                    <span className="text-[10px] text-slate-500 block italic">Isolated document. Add relation links to map real-time risk propagation.</span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-slate-400 italic">Select document standard to inspect downstream dependencies.</p>
            )}
          </div>
        </div>

        {/* AI Knowledge insights digest */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-white text-sm tracking-tight border-b border-indigo-900 pb-2 flex items-center justify-between font-sans">
            <span>💡 LuTrack AI SYSTEMS ADVISER</span>
            <span className="text-[8px] bg-emerald-900 text-emerald-100 px-2 py-0.5 rounded font-mono font-black">AI OPERATIONAL INTEL</span>
          </h3>

          <div className="space-y-3 text-xs">
            {activeDoc ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => handleAIAnalysis('summary')}
                    className={cn(
                      "px-2 py-1.5 font-bold text-[9px] rounded uppercase border text-center transition focus:outline-none",
                      aiAnalysisType === 'summary' && aiReport
                        ? "bg-indigo-650/35 text-indigo-200 border-indigo-500"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                    )}
                  >
                    Executive SOP Digest
                  </button>
                  <button
                    onClick={() => handleAIAnalysis('risk')}
                    className={cn(
                      "px-2 py-1.5 font-bold text-[9px] rounded uppercase border text-center transition focus:outline-none",
                      aiAnalysisType === 'risk' && aiReport
                        ? "bg-indigo-650/35 text-indigo-200 border-indigo-500"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                    )}
                  >
                    Vulnerability Audit
                  </button>
                  <button
                    onClick={() => handleAIAnalysis('checklists')}
                    className={cn(
                      "px-2 py-1.5 font-bold text-[9px] rounded uppercase border text-center transition focus:outline-none",
                      aiAnalysisType === 'checklists' && aiReport
                        ? "bg-indigo-650/35 text-indigo-200 border-indigo-500"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                    )}
                  >
                    Extract Checklist
                  </button>
                  <button
                    onClick={() => handleAIAnalysis('impact')}
                    className={cn(
                      "px-2 py-1.5 font-bold text-[9px] rounded uppercase border text-center transition focus:outline-none",
                      aiAnalysisType === 'impact' && aiReport
                        ? "bg-indigo-650/35 text-indigo-200 border-indigo-500"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                    )}
                  >
                    Downstream SLA Impact
                  </button>
                </div>

                {isAiLoading ? (
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center justify-center gap-2 py-6">
                    <Cpu className="h-5 w-5 text-indigo-400 animate-spin" />
                    <span className="text-[10px] font-mono text-indigo-300">Evaluating multi-step corporate protocol rules...</span>
                  </div>
                ) : aiReport ? (
                  <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl font-sans text-[11px] leading-relaxed text-slate-350 max-h-[180px] overflow-y-auto font-sans">
                    <strong className="text-white text-[10px] block uppercase font-mono tracking-wider border-b border-indigo-950 pb-1.5 mb-2 flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-emerald-400" />
                      AI AUDIT ASSESSMENT: {aiAnalysisType.toUpperCase()}
                    </strong>
                    <div className="whitespace-pre-wrap select-text">{aiReport}</div>
                  </div>
                ) : (
                  <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-xl text-center text-slate-400 text-xs italic">
                    💡 Click any diagnostic button above to evaluate safety parameters synchronously via private server endpoints.
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-400 italic">Select document to execute AI evaluation logic.</p>
            )}
          </div>
        </div>

      </div>

      {/* ==================================================
          SECTION 13: COMPREHENSIVE CREATOR DIALOG
          ================================================== */}
      {isCreateOpen && (
        <div id="sop-draft-modal" className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-2xl w-full p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b pb-3 text-slate-900">
              <div className="flex items-center gap-2">
                <BookMarked className="h-5 w-5 text-indigo-600 font-bold" />
                <h3 className="font-extrabold text-slate-900 text-sm">Draft Corporate Asset &amp; Operational SOP</h3>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600 focus:outline-none">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs font-sans">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Standard Title *</label>
                  <input
                    id="sop-title"
                    type="text"
                    placeholder="e.g. Cleanroom Class 8 HVAC Alignment Checklist"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-808 text-xs py-2 px-3 rounded-lg font-bold"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Index Group Mapping Category</label>
                  <select
                    id="sop-category-select"
                    className="w-full bg-slate-50 border border-slate-202 text-slate-808 text-xs py-2 px-3 rounded-lg"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    {initialCategoryDropdown.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Designated Owner Lead</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-202 text-slate-808 text-xs py-2 px-3 rounded-lg font-bold"
                    value={newOwnerId}
                    onChange={(e) => setNewOwnerId(e.target.value)}
                  >
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Compliance Policy Area</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-202 text-slate-808 text-xs py-2 rounded-lg"
                    value={newComplianceCat}
                    onChange={(e) => setNewComplianceCat(e.target.value as any)}
                  >
                    <option value="Regulatory">Regulatory Compliance Specification</option>
                    <option value="Safety">Safety &amp; Health Regulation</option>
                    <option value="Financial & Tax">Financial &amp; Corporate Tax Audits</option>
                    <option value="Corporate Policy">Corporate Operational Policy</option>
                    <option value="Operational SLA">Standard Operational SLA</option>
                    <option value="N/A">General Manual Reference</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Operational Threat risk level</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-202 text-slate-808 text-xs py-2 rounded-lg"
                    value={newRiskLevel}
                    onChange={(e) => setNewRiskLevel(e.target.value as any)}
                  >
                    <option value="low">Low Impact Level</option>
                    <option value="medium">Medium Standard Threshold</option>
                    <option value="high">High System Danger</option>
                    <option value="critical">Critical SLA Breach Risk</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Taxonomy Tags (SOP, Cleanroom)</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-220 text-slate-808 text-xs py-2 px-3 rounded-lg font-mono font-medium"
                    value={newTagsString}
                    onChange={(e) => setNewTagsString(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Protocol / SOP Content Instructions Breakdown</label>
                <textarea
                  id="sop-content"
                  placeholder="Insert exact detailed procedures, measurements ranges, safety checklists, emergency blowback controls..."
                  rows={8}
                  className="w-full bg-slate-50 border border-slate-202 text-slate-808 text-xs py-2 font-mono leading-relaxed"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-55 focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-lg shadow focus:outline-none"
                >
                  Publish New Standard Protocol
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
